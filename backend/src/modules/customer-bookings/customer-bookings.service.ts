import { Injectable, Logger, NotFoundException, BadRequestException, ForbiddenException, OnModuleInit } from '@nestjs/common';
import * as crypto from 'crypto';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  CustomerBooking,
  CustomerBookingDocument,
  CustomerBookingStatus,
} from '../../database/schemas/customer-booking.schema';
import { User, UserDocument } from '../../database/schemas/user.schema';
import { WalletTransaction, WalletTransactionDocument } from '../../database/schemas/wallet-transaction.schema';
import { CabCategory, CabCategoryDocument } from '../../database/schemas/home-content.schema';
import { Payment, PaymentDocument, PaymentMethod, PaymentStatus } from '../../database/schemas/payment.schema';
import { GarageVehicle, GarageVehicleDocument } from '../../database/schemas/garage-vehicle.schema';
import { GarageDriver, GarageDriverDocument } from '../../database/schemas/garage-driver.schema';
import { generatePaymentOrderId } from '../../common/utils/booking-id.util';
import Razorpay from 'razorpay';
import { NotificationsService } from '../notifications/notifications.service';
import { WhatsappService } from '../whatsapp/whatsapp.service';
import { SettingsService } from '../settings/settings.service';
import { UserRole } from '../../common/enums/user-role.enum';
import { buildInvoicePdf } from './invoice.util';
import { InvoiceTemplateService } from '../invoice-template/invoice-template.service';
import { resolveGuestUser } from '../../common/utils/guest-user.util';
import { assertMobileVerified } from '../../common/utils/mobile-verification.util';
import { getPaginationParams, buildPaginatedResult } from '../../common/utils/pagination.util';
import {
  CreateCustomerBookingDto,
  CreateGuestBookingDto,
  UpdateCustomerBookingDto,
  ApplyBookingDto,
  RateBookingDto,
} from './dto/customer-booking.dto';

/** What the admin may send when assigning a booking. */
export interface AdminAssignInput {
  /** One of the drivers who accepted (settles their wallet hold). */
  driverId?: string;
  /** Any phone number — used when nobody accepted, or to override who drives. */
  driverPhone?: string;
  driverName?: string;
  vehicle?: string;
  vehicleNumber?: string;
}

@Injectable()
export class CustomerBookingsService implements OnModuleInit {
  private readonly logger = new Logger(CustomerBookingsService.name);

  constructor(
    @InjectModel(CustomerBooking.name) private bookingModel: Model<CustomerBookingDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(WalletTransaction.name) private txModel: Model<WalletTransactionDocument>,
    @InjectModel(CabCategory.name) private cabCategoryModel: Model<CabCategoryDocument>,
    @InjectModel(Payment.name) private paymentModel: Model<PaymentDocument>,
    @InjectModel(GarageVehicle.name) private garageVehicleModel: Model<GarageVehicleDocument>,
    @InjectModel(GarageDriver.name) private garageDriverModel: Model<GarageDriverDocument>,
    private readonly notifications: NotificationsService,
    private readonly whatsapp: WhatsappService,
    private readonly settings: SettingsService,
    private readonly invoiceTemplates: InvoiceTemplateService,
  ) {}

  /** Seed `bumpedAt` from `createdAt` on pre-existing rows — see RequirementsService. */
  async onModuleInit() {
    try {
      const res = await this.bookingModel.updateMany(
        { bumpedAt: { $exists: false } },
        [{ $set: { bumpedAt: '$createdAt' } }] as any,
      );
      if (res.modifiedCount) {
        this.logger.log(`bumpedAt backfilled on ${res.modifiedCount} customer bookings`);
      }
    } catch (e: any) {
      this.logger.warn(`bumpedAt backfill skipped: ${e?.message ?? e}`);
    }
  }

  /**
   * A driver can only accept a booking with a vehicle & driver that admin has
   * APPROVED in their garage. The mobile sheet already lists approved-only, but we
   * re-check server-side (by reg number / phone) so the API can't be bypassed.
   */
  private async assertApprovedSelection(
    driverId: string,
    selection?: { vehicleNumber?: string; driverPhone?: string },
  ): Promise<void> {
    if (!selection) return;
    const userId = new Types.ObjectId(driverId);
    const reg = (selection.vehicleNumber || '').trim().toUpperCase();
    if (reg) {
      const v = await this.garageVehicleModel
        .findOne({ userId, registrationNumber: reg })
        .select('approvalStatus')
        .lean();
      if (v && v.approvalStatus !== 'approved') {
        // A ban and a pending review both fail here, but telling someone to
        // "wait for approval" when they are blocked is simply wrong.
        throw new BadRequestException(
          v.approvalStatus === 'blacklisted'
            ? 'This vehicle has been blocked by our team and cannot be used. Please pick another.'
            : 'This vehicle is awaiting admin approval. Please pick an approved vehicle.',
        );
      }
    }
    const last10 = (selection.driverPhone || '').replace(/\D/g, '').slice(-10);
    if (last10.length === 10) {
      const d = await this.garageDriverModel
        .findOne({ userId, phone: last10 })
        .select('approvalStatus')
        .lean();
      if (d && d.approvalStatus !== 'approved') {
        throw new BadRequestException(
          d.approvalStatus === 'blacklisted'
            ? 'This driver has been blocked by our team and cannot be used. Please pick another.'
            : 'This driver is awaiting admin approval. Please pick an approved driver.',
        );
      }
    }
  }

  /** The live statuses — a booking in one of these still owns its vehicle. */
  private static readonly HOLDS_VEHICLE: CustomerBookingStatus[] = [
    CustomerBookingStatus.OPEN,
    CustomerBookingStatus.CONFIRMED,
    CustomerBookingStatus.ONGOING,
  ];

  /** "19 Dec 2026, 08:00" in IST, for an error a vendor has to act on. */
  private istLabel(d: Date): string {
    return new Date(d.getTime() + CustomerBookingsService.IST_OFFSET)
      .toUTCString()
      .replace(/^\w{3}, (\d{2}) (\w{3}) (\d{4}) (\d{2}:\d{2}):\d{2} GMT$/, '$1 $2 $3, $4');
  }

  /**
   * One cab, one driver, one job at a time.
   *
   * A vendor was able to offer the same car — or the same person — on two
   * bookings that run at the same hour, and nothing noticed until two customers
   * were waiting on the same morning. This is the choke point for that: it runs
   * when the vehicle and driver are CHOSEN (on accept), not when the booking is
   * finally awarded, because by then the promise has already been made.
   *
   * Blocking here is also what keeps the later steps honest. Two live offers
   * carrying the same car can no longer exist, so the customer's pick and the
   * admin's assign cannot produce a clash on their own.
   *
   * Scoped to this vendor's own bookings on purpose: a driver's number may sit
   * in exactly one garage platform-wide (see `assertPhoneNotDuplicate`), so
   * their work is all here. A RELEASED offer is ignored — that vendor has been
   * passed over and owes the slot to nobody.
   */
  private async assertNoDoubleBooking(
    driverId: string,
    booking: any,
    selection?: { vehicleNumber?: string; driverPhone?: string },
  ): Promise<void> {
    const reg = (selection?.vehicleNumber || '').trim().toUpperCase();
    const phone = this.phoneLast10(selection?.driverPhone || '');
    if (!reg && !phone) return; // nothing named, nothing to double-book

    const want = this.bookingWindow(booking);
    if (!want) return; // undated: no window to judge, so never block on it

    const dId = new Types.ObjectId(driverId);
    const live = { $ne: 'released' };
    const or: any[] = [];
    if (reg) {
      or.push({ offers: { $elemMatch: { driverId: dId, status: live, vehicleNumber: reg } } });
      or.push({ selectedDriverId: dId, 'driverSnapshot.vehicleNumber': reg });
    }
    if (phone) {
      or.push({ offers: { $elemMatch: { driverId: dId, status: live, assignedDriverPhone: phone } } });
      or.push({ selectedDriverId: dId, assignedDriverPhone: phone });
    }

    // Narrow by date before loading anything: a window never reaches further
    // than a long round trip, so a fortnight either side is a generous bound.
    const PAD = 14 * 24 * 60 * 60 * 1000;
    const others = await this.bookingModel
      .find({
        _id: { $ne: booking._id },
        status: { $in: CustomerBookingsService.HOLDS_VEHICLE },
        travelDate: { $gte: new Date(want.start.getTime() - PAD), $lte: new Date(want.end.getTime() + PAD) },
        $or: or,
      })
      .select('bookingId travelDate travelTime tripEndDate tripEndTime durationHours offers driverSnapshot assignedDriverPhone')
      .lean();

    for (const o of others) {
      const has = this.bookingWindow(o);
      // Touching ends do not clash: a package that finishes at 12:00 leaves the
      // car free for a job that starts at 12:00.
      if (!has || has.end <= want.start || has.start >= want.end) continue;

      const sameCab =
        !!reg &&
        (((o as any).driverSnapshot?.vehicleNumber || '').toUpperCase() === reg ||
          ((o as any).offers || []).some(
            (x: any) => x.driverId?.toString() === driverId && x.status !== 'released' && (x.vehicleNumber || '').toUpperCase() === reg,
          ));
      const what = sameCab ? `Vehicle ${reg}` : 'This driver';
      throw new BadRequestException({
        message:
          `${what} is already booked on ${(o as any).bookingId} from ${this.istLabel(has.start)} to ${this.istLabel(has.end)}. ` +
          'Pick a different vehicle or driver for this trip.',
        errors: { code: 'DRIVER_VEHICLE_BUSY', conflictBookingId: (o as any).bookingId, conflict: sameCab ? 'vehicle' : 'driver' },
      });
    }
  }

  // ─── Advance payment (customer pays 10% / 100% to the platform) ─────────────

  /** Build the Razorpay client from the admin-set keys (env fallback). */
  private async getRazorpay(): Promise<Razorpay> {
    const keys = await this.settings.getRazorpayKeys();
    if (!keys.keyId || !keys.keySecret) {
      throw new BadRequestException('Payment gateway is not configured. Please contact support.');
    }
    return new Razorpay({ key_id: keys.keyId, key_secret: keys.keySecret });
  }

  /** Load a booking that belongs to this customer + compute the advance amount (₹). */
  private async advanceContext(customerId: string, id: string, percent: number) {
    const p = Math.round(percent);
    if (![10, 100].includes(p)) throw new BadRequestException('Advance must be 10% or 100%');
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Booking not found');
    const booking = await this.bookingModel.findById(id);
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.customerId.toString() !== customerId) throw new ForbiddenException('Not your booking');
    if (booking.advanceStatus === 'paid') throw new BadRequestException('Advance already paid for this booking');
    const fare = booking.finalFare || booking.estimatedFare || 0;
    const rupees = Math.max(1, Math.round((fare * p) / 100));
    return { booking, percent: p, rupees, amountPaise: rupees * 100 };
  }

  /** In-app Razorpay checkout order for a booking advance. */
  /**
   * Advance order for a booking placed without an account.
   *
   * The guest has no session, so the booking reference + the mobile they booked
   * with stand in for one: both must match the same booking before any order is
   * created. That is deliberately a pair — a booking reference alone is
   * guessable, and a mobile alone would let anyone pay against any of that
   * number's bookings.
   */
  async createGuestAdvanceOrder(bookingId: string, mobile: string, percent: number) {
    const ref = (bookingId || '').trim();
    const last10 = (mobile || '').replace(/\D/g, '').slice(-10);
    if (!ref || last10.length !== 10) throw new BadRequestException('Booking reference and mobile number are required');

    const booking = await this.bookingModel.findOne({ bookingId: ref }).select('_id customerId').lean();
    if (!booking) throw new NotFoundException('Booking not found');

    const customer: any = await this.userModel.findById((booking as any).customerId).select('mobile').lean();
    const ownerMobile = (customer?.mobile || '').replace(/\D/g, '').slice(-10);
    if (!ownerMobile || ownerMobile !== last10) {
      // Same message either way, so this can't be used to probe which
      // references exist or whose number owns them.
      throw new NotFoundException('Booking not found');
    }

    return this.createAdvanceOrder((booking as any).customerId.toString(), (booking as any)._id.toString(), percent);
  }

  async createAdvanceOrder(customerId: string, id: string, percent: number) {
    const { booking, percent: p, rupees, amountPaise } = await this.advanceContext(customerId, id, percent);
    const orderId = generatePaymentOrderId();
    let order: any;
    try {
      order = await (await this.getRazorpay()).orders.create({
        amount: amountPaise, currency: 'INR', receipt: orderId,
        notes: { bookingId: booking.bookingId, customerId, percent: `${p}` },
      });
    } catch (e: any) {
      const reason = e?.error?.description || e?.message || 'unknown error';
      throw new BadRequestException(`Payment could not start: ${reason}`);
    }
    const payment = await this.paymentModel.create({
      orderId, userId: new Types.ObjectId(customerId), bookingRef: booking._id,
      amount: rupees, status: PaymentStatus.PENDING, razorpayOrderId: order.id,
      metadata: { purpose: 'booking_advance', percent: p, bookingId: booking.bookingId },
    });
    const keys = await this.settings.getRazorpayKeys();
    return { message: 'Advance order created', data: {
      orderId: order.id, amount: amountPaise, currency: 'INR', keyId: keys.keyId,
      paymentId: payment._id, percent: p, rupees,
    } };
  }

  /** UPI QR for a booking advance (scan & pay from any UPI app). */
  async createAdvanceQr(customerId: string, id: string, percent: number) {
    const { booking, percent: p, rupees, amountPaise } = await this.advanceContext(customerId, id, percent);
    const orderId = generatePaymentOrderId();
    let qr: any;
    try {
      qr = await (await this.getRazorpay()).qrCode.create({
        type: 'upi_qr', name: 'Gora Cabs', usage: 'single_use', fixed_amount: true,
        payment_amount: amountPaise, description: `Advance ${p}% • ${booking.bookingId}`,
        notes: { bookingId: booking.bookingId, customerId, orderId, percent: `${p}` },
      } as any);
    } catch (e: any) {
      const reason = e?.error?.description || e?.message || 'unknown error';
      throw new BadRequestException(`QR could not be created: ${reason}`);
    }
    const payment = await this.paymentModel.create({
      orderId, userId: new Types.ObjectId(customerId), bookingRef: booking._id,
      amount: rupees, status: PaymentStatus.PENDING, razorpayQrId: qr.id,
      metadata: { purpose: 'booking_advance', percent: p, bookingId: booking.bookingId },
    });
    return { message: 'QR created', data: {
      qrId: qr.id, imageUrl: qr.image_url, amount: amountPaise, currency: 'INR',
      paymentId: payment._id, percent: p, rupees,
    } };
  }

  /**
   * Mark a paid advance payment onto its booking (idempotent).
   *
   * Returns whether THIS payment is the one that flipped the booking. Every
   * caller that moved real money before getting here needs that answer: if
   * another route (webhook, QR poll, a second tab) already settled the
   * advance, this payment paid for nothing and has to be given back.
   */
  private async applyAdvanceToBooking(payment: PaymentDocument): Promise<boolean> {
    if (!payment.bookingRef) return false;
    const percent = Number(payment.metadata?.percent) || 0;
    const res = await this.bookingModel.updateOne(
      {
        _id: payment.bookingRef,
        advanceStatus: { $ne: 'paid' },
        // An advance can only attach to a booking that is still alive. Gateway
        // money arrives on its own schedule — a QR scanned a minute after the
        // rider gave up, a webhook retried after an expiry — and marking a dead
        // booking "prepaid" stranded it: completion is what releases an advance
        // to the driver, and the cancel that would have refunded it has already
        // run. The caller refunds whatever this rejects.
        status: { $in: CustomerBookingsService.ADVANCE_LIVE_STATUSES },
      },
      { $set: { advanceStatus: 'paid', advanceAmount: payment.amount, advancePercent: percent, advancePaymentId: payment._id } },
    );
    return (res.modifiedCount ?? 0) > 0;
  }

  /** The booking states an advance can still legitimately be paid onto. */
  private static readonly ADVANCE_LIVE_STATUSES = [
    CustomerBookingStatus.OPEN,
    CustomerBookingStatus.CONFIRMED,
    CustomerBookingStatus.ONGOING,
  ];

  /**
   * Land a gateway advance on its booking — or, when it can't land, give it back.
   *
   * Every route that confirms Razorpay money (checkout verify, webhook, QR poll)
   * used to call `applyAdvanceToBooking` and ignore the answer. When the answer
   * was "no" the money had still been taken: it sat on a SUCCESS payment row
   * attached to a booking that was cancelled, expired, or already paid by
   * another route, with nothing downstream that would ever move it again.
   *
   * So the refusal is now handled. The money goes to the customer's wallet, the
   * payment row says REFUNDED and why, and the claim is made on the payment row
   * itself so a retried webhook cannot credit the same rupees twice.
   */
  private async settleAdvancePayment(payment: PaymentDocument): Promise<void> {
    if (await this.applyAdvanceToBooking(payment)) return;

    const booking: any = await this.bookingModel.findById(payment.bookingRef).lean();
    const why = !booking
      ? 'that booking no longer exists'
      : booking.advanceStatus === 'paid' && String(booking.advancePaymentId) !== String(payment._id)
        ? 'this advance had already been paid'
        : `the booking was ${booking.status} before this payment arrived`;

    const claimed = await this.paymentModel.findOneAndUpdate(
      { _id: payment._id, status: PaymentStatus.SUCCESS },
      { $set: { status: PaymentStatus.REFUNDED, 'metadata.refundedTo': 'customer_wallet', 'metadata.refundReason': why } },
    );
    if (!claimed) return; // another call already refunded it

    const rupees = Math.max(0, Math.round(payment.amount || 0));
    if (rupees <= 0) return;
    await this.creditCustomerWallet(
      payment.userId,
      rupees,
      payment.bookingRef,
      `Advance refunded — ${why}${booking?.bookingId ? ` · ${booking.bookingId}` : ''}`,
    );
    this.logger.warn(`Advance of ₹${rupees} could not be applied (${why}) — refunded to the customer wallet`);
  }

  /**
   * Put rupees into a customer's wallet, with the ledger row and the push that
   * have to go with them. Shared by every refund path so a customer always sees
   * the same row and the same message, wherever the money came back from.
   */
  private async creditCustomerWallet(
    customerId: Types.ObjectId,
    rupees: number,
    bookingRef: Types.ObjectId | undefined,
    note: string,
  ): Promise<void> {
    await this.userModel.updateOne({ _id: customerId }, { $inc: { customerWalletBalance: rupees } });
    await this.txModel.create({
      userId: customerId,
      wallet: 'customer',
      amount: rupees,
      type: 'credit',
      status: 'success',
      source: 'refund',
      bookingRef,
      note,
    });
    this.notifications.notifyUser(customerId, '💸 Advance refunded',
      `₹${rupees} is back in your wallet — ${note.replace(/^Advance refunded — /, '').split(' · ')[0]}.`,
      { type: 'customer_advance_refunded', amount: String(rupees) }).catch(() => {});
  }

  /**
   * Pay a booking advance out of the customer's own wallet.
   *
   * The third way to pay an advance, alongside the in-app checkout and the UPI
   * QR. Nothing goes to Razorpay: the money is already ours — the customer put
   * it in the wallet earlier — so this just moves it from their balance onto
   * the booking.
   *
   * Two things that matter:
   *
   *  - The debit is a single conditional update (`$gte` the amount), not a
   *    read-then-write. A read-check would let two taps, or a tap and a
   *    withdrawal, both pass and drive the balance negative.
   *  - Once that update succeeds the money is OUT. Everything after it is
   *    wrapped so that any failure — including losing the race to mark the
   *    advance paid — puts the money straight back rather than leaving the
   *    customer short with nothing to show for it.
   *
   * The Payment row deliberately carries no Razorpay id, so this never counts
   * again as revenue: the top-up that funded it was already counted when the
   * customer paid it in.
   */
  async payAdvanceFromWallet(customerId: string, id: string, percent: number) {
    const { booking, percent: p, rupees } = await this.advanceContext(customerId, id, percent);

    const debited = await this.userModel
      .findOneAndUpdate(
        { _id: new Types.ObjectId(customerId), customerWalletBalance: { $gte: rupees } },
        { $inc: { customerWalletBalance: -rupees } },
        { new: true },
      )
      .select('customerWalletBalance');

    if (!debited) {
      const u: any = await this.userModel.findById(customerId).select('customerWalletBalance').lean();
      const have = Math.max(0, Math.round(u?.customerWalletBalance ?? 0));
      throw new BadRequestException(
        `Your wallet has ₹${have} and this advance is ₹${rupees}. Add ₹${rupees - have} to the wallet, or pay by UPI or card.`,
      );
    }

    const refund = async () => {
      await this.userModel.updateOne(
        { _id: new Types.ObjectId(customerId) },
        { $inc: { customerWalletBalance: rupees } },
      );
    };

    let payment: PaymentDocument;
    try {
      payment = await this.paymentModel.create({
        orderId: generatePaymentOrderId(),
        userId: new Types.ObjectId(customerId),
        bookingRef: booking._id,
        amount: rupees,
        status: PaymentStatus.SUCCESS,
        method: PaymentMethod.WALLET,
        metadata: { purpose: 'booking_advance', percent: p, bookingId: booking.bookingId, paidFrom: 'customer_wallet' },
      });
    } catch (e: any) {
      await refund();
      this.logger.error(`Wallet advance failed for ${booking.bookingId}, refunded ₹${rupees}: ${e?.message ?? e}`);
      throw new BadRequestException('Could not record the payment. Your wallet has not been charged.');
    }

    const applied = await this.applyAdvanceToBooking(payment);
    if (!applied) {
      // Someone else settled this advance between our check and our write.
      await refund();
      await this.paymentModel.updateOne(
        { _id: payment._id },
        { $set: { status: PaymentStatus.FAILED, failureReason: 'Advance already paid by another method' } },
      );
      throw new BadRequestException('This advance has already been paid. Your wallet has not been charged.');
    }

    // History row, so the spend shows up in the customer's wallet alongside
    // their top-ups. Written after the booking is settled: a stray debit line
    // with no booking behind it is worse than a missing one.
    await this.txModel.create({
      userId: new Types.ObjectId(customerId),
      wallet: 'customer',
      amount: rupees,
      type: 'debit',
      status: 'success',
      source: 'booking',
      note: `Booking advance ${p}% · ${booking.bookingId}`,
    });

    return {
      message: 'Advance paid from wallet',
      data: {
        bookingId: booking.bookingId,
        percent: p,
        rupees,
        walletBalance: Math.max(0, Math.round((debited as any).customerWalletBalance ?? 0)),
      },
    };
  }

  /** Verify the in-app checkout signature, then credit the booking advance. */
  /**
   * Apply a booking advance straight from the Razorpay WEBHOOK, by order id.
   *
   * Same gap as the wallet: `verifyAdvance` is the only thing that marks the
   * advance paid, so a dropped call left the customer charged with the booking
   * still showing as unpaid. The webhook's body HMAC authenticates this, so no
   * checkout signature is involved — keep it off any route.
   *
   * `bookingRef` is what tells a booking advance apart from a subscription
   * order; idempotent via the conditional status flip.
   */
  async applyAdvanceByOrderId(razorpayOrderId: string, razorpayPaymentId?: string): Promise<void> {
    // PENDING is the only state a payment may be confirmed FROM. The guard used
    // to be "not SUCCESS", which also matched a row already refunded — so a
    // retried webhook flipped a refunded advance back to SUCCESS and paid the
    // customer out a second time.
    const payment = await this.paymentModel.findOneAndUpdate(
      { razorpayOrderId, bookingRef: { $ne: null }, status: PaymentStatus.PENDING },
      { status: PaymentStatus.SUCCESS, ...(razorpayPaymentId ? { razorpayPaymentId } : {}) },
      { new: true },
    );
    if (!payment) return; // not a booking advance, or already settled/refunded
    await this.settleAdvancePayment(payment);
    this.logger.log(`Booking advance applied via webhook for order ${razorpayOrderId}`);
  }

  async verifyAdvance(customerId: string, data: { razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string }) {
    const keys = await this.settings.getRazorpayKeys();
    const expected = crypto.createHmac('sha256', keys.keySecret)
      .update(`${data.razorpayOrderId}|${data.razorpayPaymentId}`).digest('hex');
    if (expected !== data.razorpaySignature) {
      await this.paymentModel.findOneAndUpdate({ razorpayOrderId: data.razorpayOrderId }, { status: PaymentStatus.FAILED });
      throw new BadRequestException('Payment verification failed');
    }
    // Only a PENDING payment may be confirmed — see the note in
    // `applyAdvanceByOrderId`. A refunded row must never be revived.
    const payment = await this.paymentModel.findOneAndUpdate(
      { razorpayOrderId: data.razorpayOrderId, status: PaymentStatus.PENDING },
      { status: PaymentStatus.SUCCESS, razorpayPaymentId: data.razorpayPaymentId, razorpaySignature: data.razorpaySignature },
      { new: true },
    );
    if (!payment) {
      const existing = await this.paymentModel.findOne({ razorpayOrderId: data.razorpayOrderId });
      if (existing?.status === PaymentStatus.SUCCESS) return { message: 'Advance already paid' };
      if (existing?.status === PaymentStatus.REFUNDED) {
        return { message: 'This payment was refunded to your wallet' };
      }
      if (existing) throw new BadRequestException('This payment can no longer be confirmed');
      throw new NotFoundException('Payment not found');
    }
    await this.settleAdvancePayment(payment);
    return { message: 'Advance paid', data: { advanceAmount: payment.amount } };
  }

  /** Poll a QR advance: reconcile with Razorpay, credit the booking when paid. */
  async advancePaymentStatus(paymentId: string, customerId: string) {
    if (!Types.ObjectId.isValid(paymentId)) throw new NotFoundException('Payment not found');
    const payment = await this.paymentModel.findById(paymentId);
    if (!payment || payment.userId?.toString() !== customerId) throw new NotFoundException('Payment not found');
    if (payment.status === PaymentStatus.PENDING && payment.razorpayQrId) {
      try {
        const qr: any = await (await this.getRazorpay()).qrCode.fetch(payment.razorpayQrId);
        const received = Number(qr?.payments_amount_received || 0);
        const count = Number(qr?.payments_count_received || 0);
        if (count > 0 || (received > 0 && received >= Number(payment.amount || 0) * 100)) {
          payment.status = PaymentStatus.SUCCESS;
          await payment.save();
          await this.settleAdvancePayment(payment);
        }
      } catch (e: any) {
        this.logger.warn(`Advance QR reconcile failed ${paymentId}: ${e?.message}`);
      }
    }
    const fresh = await this.paymentModel.findById(paymentId).select('status').lean();
    return { message: 'ok', data: { status: fresh?.status, paid: fresh?.status === PaymentStatus.SUCCESS } };
  }

  /**
   * The end date a booking may actually keep.
   *
   * Only two kinds of trip have one: a Round Trip, whose end date IS the
   * return, and Hire a Driver, which is a date range. A One Way or Local trip
   * has no return leg and its form offers no end-date field — so an end date
   * arriving on one is never something the customer chose. It came from a
   * moment spent on the Round Trip tab before switching back, and once stored
   * the driver's card announced "Return: 10 Dec" on a one-way trip.
   *
   * The app was fixed too, but the rule belongs here as well: the app, the
   * website, the admin panel and the WhatsApp bot all write this field, and
   * only the server sees all four.
   *
   * `subType` is free text and production holds every spelling of it —
   * "Round Trip", "round_trip" and "roundtrip" are all real rows — so the
   * comparison is on letters alone. Reading one of those as one-way would
   * strip a return date the customer really did choose.
   */
  private static tripEndFor(dto: { serviceType?: string; subType?: string; tripEndDate?: string }): Date | undefined {
    if (!dto.tripEndDate) return undefined;
    const sub = (dto.subType || '').toLowerCase().replace(/[^a-z]/g, '');
    const keeps = dto.serviceType === 'hire_driver' || sub === 'roundtrip';
    if (!keeps) return undefined;
    const d = new Date(dto.tripEndDate);
    return isNaN(d.getTime()) ? undefined : d;
  }

  private genBookingId(): string {
    return `CB${Date.now().toString().slice(-7)}${Math.floor(100 + Math.random() * 900)}`;
  }

  // ─── Platform due (commission + GST) ───────────────────────────────────────

  /**
   * The slice of a booking that belongs to the platform, not the driver:
   *
   *   commission = platformCommissionPercent % of (base fare + driver allowance)
   *   due        = commission + the booking's GST
   *
   * GST is included because it is the platform's to remit — the driver collects
   * the full amount from the customer but never keeps the tax. Commission is
   * charged on the ride only, never on GST (no tax-on-tax) and never on the toll
   * / parking the driver pays out of pocket.
   *
   * Worked example — base 10000, allowance 300, GST 560, commission 10%:
   *   commission = 10% of 10300        = 1030
   *   due        = 1030 + 560          = 1590
   *   customer pays                      10860
   *   driver keeps 10860 - 1590        = 9270
   */
  async platformDueFor(booking: any, fareOverride?: number): Promise<{ commission: number; gst: number; due: number }> {
    const settings: any = await this.settings.getSettings();
    const percent = Math.max(0, Math.min(100, Number(settings?.platformCommissionPercent) || 0));
    const gst = Math.max(0, Math.round(Number(booking?.gstAmount) || 0));

    // The ride portion the commission applies to. Prefer the stored split; for a
    // booking saved before that existed (or a driver-quoted fare), fall back to
    // the fare minus GST so we never charge commission on the tax.
    const total = Number(fareOverride ?? booking?.finalFare ?? booking?.estimatedFare) || 0;
    const stored = (Number(booking?.baseFare) || 0) + (Number(booking?.driverAllowance) || 0);
    const ride = stored > 0 ? stored : Math.max(0, total - gst);

    const commission = Math.round((ride * percent) / 100);
    return { commission, gst, due: commission + gst };
  }

  /** What the driver actually takes home: everything the customer pays, less the
   * platform's cut. `due` is the amount frozen on the offer when they accepted. */
  private driverEarningFor(total: number, due: number): number {
    return Math.max(0, Math.round((Number(total) || 0) - (Number(due) || 0)));
  }

  // ─── Wallet ledger (atomic available ↔ held ↔ settled) ─────────────────────

  /** Move `amount` from a driver's AVAILABLE to HELD. Returns false if short. */
  private async holdFunds(driverId: Types.ObjectId, amount: number, bookingRef: Types.ObjectId): Promise<boolean> {
    if (amount <= 0) return true;
    const res = await this.userModel.updateOne(
      { _id: driverId, walletBalance: { $gte: amount } },
      { $inc: { walletBalance: -amount, heldBalance: amount } },
    );
    if (!res.modifiedCount) return false;
    await this.txModel.create({
      userId: driverId, amount, type: 'debit', status: 'success',
      source: 'hold', bookingRef, note: 'Booking commitment hold',
    });
    return true;
  }

  /** Move `amount` from HELD back to AVAILABLE (application not selected / cancelled).
   * Guarded by heldBalance >= amount so a double-release can't drive held negative
   * or credit the wallet twice; the ledger row is only written when the move applies. */
  private async releaseHold(driverId: Types.ObjectId, amount: number, bookingRef: Types.ObjectId): Promise<void> {
    if (amount <= 0) return;
    const res = await this.userModel.updateOne(
      { _id: driverId, heldBalance: { $gte: amount } },
      { $inc: { heldBalance: -amount, walletBalance: amount } },
    );
    if (!res.modifiedCount) {
      this.logger.warn(`releaseHold skipped (held<${amount}) for ${driverId} on ${bookingRef}`);
      return;
    }
    await this.txModel.create({
      userId: driverId, amount, type: 'credit', status: 'success',
      source: 'release', bookingRef, note: 'Booking hold released',
    });
  }

  /** Consume `amount` from HELD as final settlement/commission (leaves the wallet).
   * Guarded so it can only ever settle once per hold. */
  private async settleHold(driverId: Types.ObjectId, amount: number, bookingRef: Types.ObjectId): Promise<void> {
    if (amount <= 0) return;
    const res = await this.userModel.updateOne(
      { _id: driverId, heldBalance: { $gte: amount } },
      { $inc: { heldBalance: -amount } },
    );
    if (!res.modifiedCount) {
      this.logger.warn(`settleHold skipped (held<${amount}) for ${driverId} on ${bookingRef}`);
      return;
    }
    await this.txModel.create({
      userId: driverId, amount, type: 'debit', status: 'success',
      source: 'settle', bookingRef, note: 'Booking commission settled',
    });
  }

  /** Refund `amount` straight to AVAILABLE (e.g. customer cancels an already-confirmed
   * booking — the selected driver is blameless, so their settled commitment comes back). */
  private async refundToWallet(driverId: Types.ObjectId, amount: number, bookingRef: Types.ObjectId, note: string): Promise<void> {
    if (amount <= 0) return;
    await this.userModel.updateOne({ _id: driverId }, { $inc: { walletBalance: amount } });
    await this.txModel.create({
      userId: driverId, amount, type: 'credit', status: 'success',
      source: 'refund', bookingRef, note,
    });
  }

  /**
   * Give a prepaid advance back when the booking dies before the driver earns it.
   *
   * The advance leaves the customer the moment they pay it, and the driver is
   * only credited when the trip COMPLETES (see the release in `verifyTripOtp`).
   * Every other ending — the customer cancels, the driver cancels, nobody is
   * selected and it expires — therefore used to leave the money belonging to
   * nobody: debited from the customer, never credited to anyone, and absent
   * from both ledgers. The cancellation policy the app prints for the customer
   * ("Free cancellation before the driver starts the trip") promises otherwise.
   *
   * It always lands in the CUSTOMER WALLET. For a wallet advance that is an
   * exact reversal of the debit; a card/UPI advance becomes wallet money rather
   * than a bank refund, because nothing here talks to Razorpay's refunds API.
   *
   * `advanceRefundedAt` is claimed atomically and `advanceReleasedAt` must still
   * be empty, so a retried request, two cancels racing, or a cancel arriving
   * after the driver was already paid can never pay the advance out twice.
   *
   * @returns the rupees refunded, or 0 when there was nothing to give back.
   */
  private async refundAdvanceToCustomer(bookingId: Types.ObjectId, why: string): Promise<number> {
    // `field: null` matches "missing" as well as "null" in Mongo, which is what
    // we want: these two are only ever set, never initialised.
    const claimed = await this.bookingModel.findOneAndUpdate(
      {
        _id: bookingId,
        advanceStatus: 'paid',
        advanceAmount: { $gt: 0 },
        advanceReleasedAt: null,
        advanceRefundedAt: null,
      },
      { $set: { advanceRefundedAt: new Date() } },
    );
    if (!claimed) return 0;

    const rupees = Math.max(0, Math.round(claimed.advanceAmount || 0));
    if (rupees <= 0) return 0;

    await this.creditCustomerWallet(claimed.customerId, rupees, claimed._id, `Advance refunded — ${why} · ${claimed.bookingId}`);
    if (claimed.advancePaymentId) {
      await this.paymentModel.updateOne(
        { _id: claimed.advancePaymentId },
        { $set: { status: PaymentStatus.REFUNDED, 'metadata.refundedTo': 'customer_wallet', 'metadata.refundReason': why } },
      );
    }
    this.logger.log(`Refunded ₹${rupees} advance to customer wallet for ${claimed.bookingId} (${why})`);
    return rupees;
  }

  // ─── Auto-expiry: release holds on OPEN bookings past their expiry ──────────

  /**
   * Every 10 minutes, close OPEN bookings whose expiry has passed: release every
   * applicant's held commitment back to their wallet and mark the booking EXPIRED.
   * This is the safety net for bookings the customer never selected or cancelled.
   */
  @Cron(CronExpression.EVERY_10_MINUTES)
  async expireStaleBookings() {
    const now = new Date();
    const stale = await this.bookingModel
      .find({ status: CustomerBookingStatus.OPEN, expiresAt: { $lte: now } })
      .limit(200);
    if (!stale.length) return;
    let expired = 0;
    for (const booking of stale) {
      try {
        // Atomically claim OPEN → EXPIRED so overlapping cron runs (or a
        // simultaneous select/cancel) can't release the same holds twice.
        const claimed = await this.bookingModel.findOneAndUpdate(
          { _id: booking._id, status: CustomerBookingStatus.OPEN },
          { $set: { status: CustomerBookingStatus.EXPIRED } },
        );
        if (!claimed) continue; // another process already handled it
        expired++;
        for (const o of booking.offers as any[]) {
          if (o.status === 'applied') {
            await this.releaseHold(o.driverId, o.holdAmount, booking._id);
            o.status = 'released';
          }
        }
        booking.status = CustomerBookingStatus.EXPIRED;
        await booking.save();
        // Nobody was ever selected, so a prepaid advance has to go back.
        await this.refundAdvanceToCustomer(booking._id, 'booking expired with no driver');
        this.notifications.notifyUser(booking.customerId, 'Booking Expired',
          `Your ${booking.serviceType} booking ${booking.bookingId} expired with no driver selected.`,
          { type: 'customer_booking_expired', bookingId: booking.bookingId }).catch(() => {});
      } catch (e: any) {
        this.logger.warn(`expireStaleBookings ${booking.bookingId}: ${e?.message}`);
      }
    }
    if (expired) this.logger.log(`Expired ${expired} stale customer bookings (holds released)`);
  }

  // ─── Admin ─────────────────────────────────────────────────────────────────

  /** Read-only list of all customer bookings for the admin panel. */
  async listAllForAdmin(filters: { status?: string; serviceType?: string }) {
    const q: any = {};
    if (filters.status) q.status = filters.status;
    if (filters.serviceType) q.serviceType = filters.serviceType;
    const rows = await this.bookingModel
      .find(q)
      .sort({ createdAt: -1 })
      .limit(500)
      .populate('customerId', 'fullName mobile city')
      .populate('selectedDriverId', 'fullName mobile')
      .lean();
    // Expose how many drivers have accepted (so the list can badge OPEN rows) but
    // never leak the offer array itself.
    const data = rows.map((b: any) => ({
      ...b,
      acceptedCount: (b.offers ?? []).filter((o: any) => o.status !== 'released').length,
      offers: undefined,
    }));
    return { message: 'All customer bookings', data };
  }

  // ─── Customer side ─────────────────────────────────────────────────────────

  /**
   * Place a booking for someone who has NOT signed in — the website collects a
   * name and a mobile number and nothing else.
   *
   * The number is unverified, so this is treated as a claim, never as proof of
   * identity:
   *
   *  - It issues NO tokens and returns NO account data. If it did, typing a
   *    stranger's number would be a complete authentication bypass — this is the
   *    one line that must never move.
   *  - An existing account with that number is reused, so a customer who books
   *    here sees the booking in the app when they next sign in. It also means a
   *    mistyped number files the booking under someone else's account; that is
   *    accepted (a booking is not sensitive data) and is the cost of skipping
   *    OTP. The owner can cancel it.
   *  - A number with no account gets a minimal customer account created for it —
   *    no password, so nothing can be signed into until they register properly.
   *
   * Abuse is bounded only by the global per-IP throttler, so that must stay on.
   */
  async createGuestBooking(dto: CreateGuestBookingDto) {
    // The number must have answered an OTP first.
    //
    // This endpoint is public and creates a customer account from whatever
    // number it is handed, so without this anyone could file bookings against
    // a stranger's phone — and a driver would be dispatched to someone who
    // never asked for a cab. Checking it here rather than only in the website
    // form means a direct call to the API cannot skip it.
    assertMobileVerified(dto.guestMobile, dto.verificationToken);

    const { userId, created } = await resolveGuestUser(this.userModel, {
      name: dto.guestName,
      mobile: dto.guestMobile,
      email: dto.guestEmail,
    });
    if (created) this.logger.log(`Guest booking: created a customer account for a new number`);

    // Strip the guest fields before they reach the booking document — they are
    // routing information for this endpoint, not part of a booking.
    const { guestName: _n, guestMobile: _m, guestEmail: _e, verificationToken: _t, ...bookingDto } = dto as any;
    // Mark where it came from. Nothing else calls this endpoint — the app
    // books with a session — so "guest booking" means "booked on the site",
    // and that decides how the trip code reaches the customer later.
    const result = await this.create(userId, { ...bookingDto, source: 'web' });

    // Deliberately narrow: the booking only, never the user it was filed against.
    const booking: any = (result as any)?.data ?? {};
    return {
      message: 'Booking request created',
      data: { _id: booking._id, bookingId: booking.bookingId, status: booking.status },
    };
  }

  async create(customerId: string, dto: CreateCustomerBookingDto) {
    const travelDate = dto.travelDate ? new Date(dto.travelDate) : undefined;
    // Always set an expiry so the auto-release cron can never leave holds stuck:
    // 24h after travel if known, else 7 days from creation as a safety net.
    const expiresAt = travelDate
        ? new Date(travelDate.getTime() + 24 * 60 * 60 * 1000)
        : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const booking = await this.bookingModel.create({
      bookingId: this.genBookingId(),
      customerId: new Types.ObjectId(customerId),
      serviceType: dto.serviceType,
      subType: dto.subType || '',
      // Record which fare was booked rather than inferring it later from the
      // free text in `notes`. An older app build sends nothing, so fall back to
      // the same wording it writes — that keeps old and new clients in step.
      fareMode: (dto as any).fareMode
        || CustomerBookingsService.resolveFareMode({ subType: dto.subType, notes: dto.notes }),
      pickup: dto.pickup || {},
      drop: dto.drop || {},
      stops: dto.stops || [],
      pickupCity: dto.pickupCity || dto.pickup?.address || '',
      dropCity: dto.dropCity || dto.drop?.address || '',
      travelDate,
      travelTime: dto.travelTime || '',
      tripEndDate: CustomerBookingsService.tripEndFor(dto),
      tripEndTime: CustomerBookingsService.tripEndFor(dto) ? dto.tripEndTime || '' : '',
      passengers: dto.passengers || 1,
      vehicleType: dto.vehicleType || '',
      durationHours: dto.durationHours || 0,
      notes: dto.notes || '',
      source: (dto as any).source === 'web' ? 'web' : 'app',
      // Who the assigned driver calls for THIS trip, which need not be the
      // account holder — someone books a cab for a parent, a company books for
      // a guest. The DTO has accepted these since the app started sending them
      // and the read paths already gate them (blanked in the feed, revealed
      // only to the selected driver), but the document was never given them,
      // so every driver got the account number instead.
      contactName: (dto.contactName ?? '').trim(),
      contactMobile: (dto.contactMobile ?? '').trim(),
      estimatedFare: dto.estimatedFare || 0,
      // Fare breakdown snapshot — lets the driver side show a GST-exclusive amount.
      baseFare: dto.baseFare || 0,
      driverAllowance: dto.driverAllowance || 0,
      gstAmount: dto.gstAmount || 0,
      ratePerKm: dto.ratePerKm || 0,
      estimatedDistance: dto.estimatedDistance || 0,
      // Round-trip rental snapshot from the chosen cab (0 = no extra-km tracking).
      dailyKmLimit: dto.dailyKmLimit || 0,
      extraKmPrice: dto.extraKmPrice || 0,
      includedKm: dto.includedKm || 0,
      // Local hourly-package snapshot (0 = not a Local package booking).
      packageHours: dto.packageHours || 0,
      extraHourPrice: dto.extraHourPrice || 0,
      status: CustomerBookingStatus.OPEN,
      expiresAt,
    });

    // Fan the new request out to eligible drivers/vendors so they can apply.
    this.notifyEligibleDrivers(booking).catch(() => {});

    return { message: 'Booking request created', data: booking };
  }

  /**
   * Push a "New Customer Booking" alert to every eligible driver/vendor whose
   * business city matches the trip, so the request shows up for them to quote.
   * Fire-and-forget — never blocks booking creation.
   *
   * Delegates to NotificationsService, which sends it as a LOUD alert (silent
   * high-importance channel + the full trip in the payload) so the app rings
   * and shows the popup card, exactly like a new requirement. It used to be one
   * quiet per-driver notifyUser call — which also wrote 500 inbox rows per
   * booking and never rang.
   */
  private async notifyEligibleDrivers(booking: any) {
    // The alert payload carries `notes` verbatim into the popup card and the
    // floating overlay on EVERY eligible driver's phone — so it is a broadcast,
    // and the rider's contact must be stripped here too. Redacting only the
    // feed left this path wide open: the push reaches far more drivers than the
    // feed ever does, and it arrives whether or not anyone opens the app.
    await this.notifications.notifyNewCustomerBooking({
      ...(booking?.toObject?.() ?? booking),
      notes: this.redactContactFromNotes(booking?.notes),
    });
  }

  async getMyBookings(customerId: string, status?: string) {
    const filter: any = { customerId: new Types.ObjectId(customerId) };
    if (status) filter.status = status;
    const data = await this.bookingModel.find(filter).sort({ createdAt: -1 }).lean();
    // Hide the assigned driver's phone until the reveal window (admin setting).
    const revealHours = await this.getContactRevealHours();
    const gated = (data as any[]).map((b) => {
      if (!b.driverSnapshot || !b.selectedDriverId) return b;
      const revealed = this.contactVisible(b, revealHours);
      return {
        ...b,
        driverSnapshot: { ...b.driverSnapshot, phone: revealed ? (b.driverSnapshot.phone || '') : '' },
        contactLocked: !revealed,
        contactRevealHours: revealHours,
      };
    });
    return { message: 'My bookings', data: gated };
  }

  /** Full booking with offer driver profiles resolved (customer view). */
  async getBookingForCustomer(customerId: string, id: string) {
    // Opt into the select:false OTP fields — the customer is allowed to see the
    // active trip OTP (they read it out to the driver).
    const booking = await this.bookingModel
      .findById(id)
      .select('+tripOtp +tripOtpAction +tripOtpExpiresAt')
      .lean();
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.customerId.toString() !== customerId) throw new ForbiddenException('Not your booking');
    return { message: 'Booking', data: await this.withOfferProfiles(booking) };
  }

  /**
   * Build a PDF invoice for a COMPLETED booking. Access: the booking's customer,
   * its selected driver, or an admin. Returns the raw PDF bytes + a filename.
   */
  async getInvoice(userId: string, roles: string[], id: string): Promise<{ buffer: Buffer; filename: string }> {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Booking not found');
    const booking: any = await this.bookingModel.findById(id).lean();
    if (!booking) throw new NotFoundException('Booking not found');

    await this.assertInvoiceAccess(booking, userId, roles);
    return this.buildInvoiceForBooking(booking, await this.invoiceShowsBreakdown(booking, userId, roles));
  }

  /** Access check shared by the direct download and the tokenized link. */
  private async assertInvoiceAccess(booking: any, userId: string, roles: string[]) {
    const isAdmin = (roles || []).some((r) => r === UserRole.ADMIN || r === UserRole.SUPER_ADMIN);
    const isCustomer = booking.customerId?.toString() === userId;
    const isDriver = await this.canOperateBooking(booking, userId);
    if (!isAdmin && !isCustomer && !isDriver) throw new ForbiddenException('Not allowed');
    if (booking.status !== CustomerBookingStatus.COMPLETED) {
      throw new BadRequestException('Invoice is available only after the trip is completed');
    }
  }

  /**
   * Who gets the GST/allowance breakdown: the customer and admin do; a caller who
   * is ONLY the (assigned) driver gets the simpler invoice. (Call after access check.)
   */
  private async invoiceShowsBreakdown(booking: any, userId: string, roles: string[]): Promise<boolean> {
    const isAdmin = (roles || []).some((r) => r === UserRole.ADMIN || r === UserRole.SUPER_ADMIN);
    const isCustomer = booking.customerId?.toString() === userId;
    const isDriver = await this.canOperateBooking(booking, userId);
    return !(isDriver && !isCustomer && !isAdmin);
  }

  // ── Tokenized invoice link (lets the app open the PDF in the browser, so it
  // works without the path_provider/share_plus plugins on the device) ──────────
  private invoiceSecret(): string {
    return process.env.JWT_SECRET || process.env.ENCRYPTION_KEY || 'gora-invoice';
  }

  /**
   * @param ttlMs how long the link stays valid. Fifteen minutes is right for
   *   a button the customer just tapped; a link sent to WhatsApp needs to
   *   outlive the moment, because Meta fetches it on its own schedule and
   *   the customer may open the chat later.
   */
  private makeInvoiceToken(id: string, breakdown = true, ttlMs = 15 * 60 * 1000): string {
    const exp = Date.now() + ttlMs;
    // `b` = whether the opened PDF shows the GST/allowance breakdown (customer) or
    // the simple driver view; signed so it can't be flipped to peek at the split.
    const payload = `${id}.${exp}.${breakdown ? '1' : '0'}`;
    const sig = crypto.createHmac('sha256', this.invoiceSecret()).update(payload).digest('hex');
    return Buffer.from(`${payload}.${sig}`).toString('base64url');
  }

  private verifyInvoiceToken(token: string): { id: string; breakdown: boolean } {
    let decoded = '';
    try {
      decoded = Buffer.from(token, 'base64url').toString('utf8');
    } catch {
      throw new BadRequestException('Invalid invoice link');
    }
    const parts = decoded.split('.');
    // New tokens: id.exp.b.sig (4 parts). Old tokens: id.exp.sig (3 parts, breakdown defaults on).
    const sig = parts.pop() as string;
    const [id, expStr, bStr] = parts;
    if (!id || !expStr || !sig) throw new BadRequestException('Invalid invoice link');
    const expected = crypto.createHmac('sha256', this.invoiceSecret()).update(parts.join('.')).digest('hex');
    if (expected !== sig) throw new ForbiddenException('Invalid or tampered invoice link');
    if (Date.now() > Number(expStr)) throw new BadRequestException('Invoice link expired — please try again');
    return { id, breakdown: bStr !== '0' };
  }

  /** Access-checked → returns a short-lived token the app opens as a public URL. */
  async getInvoiceLink(userId: string, roles: string[], id: string): Promise<{ token: string }> {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Booking not found');
    const booking: any = await this.bookingModel.findById(id).lean();
    if (!booking) throw new NotFoundException('Booking not found');
    await this.assertInvoiceAccess(booking, userId, roles);
    return { token: this.makeInvoiceToken(id, await this.invoiceShowsBreakdown(booking, userId, roles)) };
  }

  /** Public: serve the PDF for a valid signed token (no login header needed). */
  async getInvoiceByToken(token: string): Promise<{ buffer: Buffer; filename: string }> {
    const { id, breakdown } = this.verifyInvoiceToken(token);
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Booking not found');
    const booking: any = await this.bookingModel.findById(id).lean();
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status !== CustomerBookingStatus.COMPLETED) {
      throw new BadRequestException('Invoice is available only after the trip is completed');
    }
    return this.buildInvoiceForBooking(booking, breakdown);
  }

  /**
   * Build the booking's PDF invoice.
   *
   * NOTE: the invoice is now IDENTICAL for the customer and the driver. The
   * driver collects the full fare (GST included) in cash, and Gora's share was
   * already taken from their wallet when the booking was assigned — so there is
   * no second, GST-free version of the bill any more. `showTaxBreakdown` is kept
   * only because the tokenized invoice link still signs it; it no longer changes
   * what the PDF contains.
   *
   * (historical) `showTaxBreakdown` was the CUSTOMER view: the
   * fare includes GST and the Fare Summary itemises Base fare / Driver allowance /
   * GST. The DRIVER view (false) excludes GST entirely — GST is the platform's,
   * not collected by the driver — so the total is the GST-free amount the driver
   * actually collects in cash, shown as a single "Ride fare" line + extras.
   */
  private async buildInvoiceForBooking(
    booking: any,
    showTaxBreakdown = true,
  ): Promise<{ buffer: Buffer; filename: string }> {
    const customer: any = await this.userModel
      .findById(booking.customerId)
      .select('fullName mobile')
      .lean();

    const gstAmount = Math.max(0, Math.round(booking.gstAmount || 0));
    const rawFare = booking.finalFare || booking.estimatedFare || 0;
    // The driver collects the FULL amount in cash — GST included. We are already
    // paid: our commission + GST came out of their wallet when the booking was
    // assigned, so there is nothing for them to settle with us afterwards.
    // Both copies of the invoice therefore show the same total.
    const fare = rawFare;
    const mode = CustomerBookingsService.resolveFareMode(booking);
    // Toll is only ever a SEPARATE line when the rider pays it on top of the
    // fare — that is Best Price. On All Inclusive it is priced inside the fare,
    // and the driver's trip-end screen shows it inside the base too, so pulling
    // it back out here would make the two bills disagree.
    //
    // The notes fallback is for old Best Price bookings, which recorded the
    // driver's toll as text before `tollCharge` existed. It must not run on an
    // All Inclusive booking: its notes say "Toll included (auto): Rs.500", which
    // is the opposite claim.
    let tollAmount = 0;
    if (mode === 'best_price') {
      tollAmount = Math.max(0, Math.round(booking.tollCharge || 0));
      if (!tollAmount) {
        const m = /toll[^0-9]{0,12}(\d+)/i.exec(booking.notes || '');
        if (m) tollAmount = Math.min(Number(m[1]) || 0, fare);
      }
    }
    const fareMode = mode === 'all_inclusive' ? 'All Inclusive' : mode === 'best_price' ? 'Best Price' : undefined;

    // Car details for the invoice: match the booked class (vehicleType is the cab
    // category name) and read its class/seats/bags/per-km rate from the admin panel.
    const fuelMatch = /fuel[:\s-]*([a-zA-Z]+)/i.exec(booking.notes || '');
    const fuel = fuelMatch ? fuelMatch[1] : '';
    // When a round trip comes back, printed as dd-MM-yyyy.
    //
    // `tripEndDate` is the real field and is set on every round trip, so it is
    // read first. Scraping it out of the notes was the only source before, with
    // a dd-MM-yyyy pattern — and the website writes 2026-11-28, so every bill
    // for a website round trip came out with no return date at all. The notes
    // remain a fallback for older rows, in either order.
    const returnDate = (() => {
      const d = booking.tripEndDate ? new Date(booking.tripEndDate) : null;
      if (d && !isNaN(d.getTime())) {
        const p = (n: number) => String(n).padStart(2, '0');
        return `${p(d.getDate())}-${p(d.getMonth() + 1)}-${d.getFullYear()}`;
      }
      const m = /Return date:\s*(\d{2,4})-(\d{2})-(\d{2,4})/i.exec(booking.notes || '');
      if (!m) return '';
      // Whichever side carries four digits is the year.
      return m[1].length === 4 ? `${m[3]}-${m[2]}-${m[1]}` : `${m[1]}-${m[2]}-${m[3]}`;
    })();
    let carClass = '';
    let carSeats = 0;
    let carBags = '';
    // The discount is read for ONE purpose: bookings made before the per-km
    // rate was recorded store only the discounted fare, and the discount is
    // the single thing standing between that and km x rate. The rate itself
    // comes off the booking, never off today's price list.
    let discountPercent = 0;
    try {
      if (booking.vehicleType) {
        const cat: any = await this.cabCategoryModel
          .findOne({ name: new RegExp(`^${booking.vehicleType}$`, 'i') })
          .lean();
        if (cat) {
          carClass = cat.vehicleClass || '';
          carSeats = cat.seats || 0;
          carBags = cat.bags || '';
          discountPercent = Number(cat.discountPercent) || 0;
        }
      }
    } catch {
      /* best-effort — invoice still renders without car details */
    }

    // The layout, company details, tax rates and wording all come from the
    // design the admin saved in the Invoice Design page.
    const template = await this.invoiceTemplates.getSafe();

    const buffer = await buildInvoicePdf({
      bookingId: booking.bookingId,
      serviceType: booking.serviceType,
      subType: booking.subType,
      customerName: customer?.fullName || 'Customer',
      customerMobile: customer?.mobile || '',
      customerEmail: (customer as any)?.email || '',
      customerAddress: [(customer as any)?.city, (customer as any)?.state].filter(Boolean).join(', '),
      driverName: booking.driverSnapshot?.name || 'Driver',
      driverPhone: booking.driverSnapshot?.phone || '',
      vehicle: booking.driverSnapshot?.vehicle || booking.vehicleType || '',
      vehicleNumber: booking.driverSnapshot?.vehicleNumber || '',
      carName: booking.vehicleType || '',
      carClass,
      carSeats,
      carBags,
      carFuel: fuel,
      ratePerKm: booking.ratePerKm || 0,
      discountPercent,
      dailyKmLimit: booking.dailyKmLimit || 0,
      pickup: booking.pickup?.address || '',
      drop: booking.drop?.address || '',
      pickupCity: booking.pickupCity || '',
      dropCity: booking.dropCity || '',
      travelDate: booking.travelDate,
      travelTime: booking.travelTime,
      returnDate,
      startedAt: booking.startedAt,
      completedAt: booking.completedAt,
      distanceKm: booking.estimatedDistance || 0,
      passengers: booking.passengers || 0,
      fare,
      tollAmount,
      parkingCharge: Math.max(0, Math.round(booking.parkingCharge || 0)),
      otherCharge: Math.max(0, Math.round(booking.otherCharge || 0)),
      // Driver's copy hides the tax split — pass 0 so the invoice collapses to a
      // single "Ride fare" line while the TOTAL stays the same.
      // Both copies show the real split now. The driver collects the whole amount
      // including GST, so hiding the GST line from them would leave the invoice
      // lines not adding up to the total they're handed.
      driverAllowance: Math.max(0, Math.round(booking.driverAllowance || 0)),
      gstAmount: Math.max(0, Math.round(booking.gstAmount || 0)),
      fareMode,
      includedKm: booking.includedKm || 0,
      trackedKm: booking.trackedKm || 0,
      extraKm: booking.extraKm || 0,
      extraKmPrice: booking.extraKmPrice || 0,
      extraCharge: booking.extraCharge || 0,
      // Local hourly package.
      packageHours: booking.packageHours || 0,
      extraHourPrice: booking.extraHourPrice || 0,
      extraHours: booking.extraHours || 0,
      extraHourCharge: booking.extraHourCharge || 0,
      advanceAmount: booking.advanceStatus === 'paid' ? (booking.advanceAmount || 0) : 0,
      // The customer hands the driver the whole amount, GST included. Gora's
      // share was already collected from the driver's wallet up front, so the
      // note is the same on both copies.
      paymentMode: `Cash Rs. ${rawFare.toLocaleString('en-IN')} — paid directly to the driver`,
    }, template);

    return { buffer, filename: `Gora-Invoice-${booking.bookingId}.pdf` };
  }

  /** Static cancellation policy shown to the customer (no longer admin-configurable). */
  private static readonly CANCELLATION_POLICY =
    'Free cancellation before the driver starts the trip. After the trip starts, charges may apply as per driver terms.';

  /**
   * Pickup instant for a customer booking. travelDate is stored at UTC-midnight of
   * the pickup day; travelTime is a free-form IST display string ("5:30 PM" or
   * "17:30"). Combine them into a real instant; null if unparseable.
   */
  private pickupInstant(booking: any): Date | null {
    return this.istInstant(booking?.travelDate, booking?.travelTime);
  }

  private static readonly IST_OFFSET = 5.5 * 60 * 60 * 1000;

  /**
   * Combine a stored UTC-midnight date with a free-form IST time string into a
   * real instant. `defH`/`defM` are the wall-clock time to assume when the
   * string is missing or unparseable — 00:00 for the start of a day, 23:59 for
   * its end.
   *
   * Pulled out of `pickupInstant` so the booking-window code below can do the
   * same thing to `tripEndDate`/`tripEndTime`.
   */
  private istInstant(date: any, time?: string, defH = 0, defM = 0): Date | null {
    if (!date) return null;
    const d = new Date(date);
    if (isNaN(d.getTime())) return null;
    let hours = defH;
    let mins = defM;
    const m = /^(\d{1,2}):(\d{2})\s*(AM|PM)?/i.exec((time || '').trim());
    if (m) {
      hours = parseInt(m[1], 10) % 24;
      mins = parseInt(m[2], 10);
      const ap = m[3] ? m[3].toUpperCase() : '';
      if (ap === 'PM' && hours < 12) hours += 12;
      if (ap === 'AM' && hours === 12) hours = 0;
    }
    const istWall = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), hours, mins);
    return new Date(istWall - CustomerBookingsService.IST_OFFSET);
  }

  /**
   * The slot a booking takes OUT of a vehicle's (and its driver's) day.
   *
   * A cab cannot be in two places at once, so before a vendor offers one we ask
   * what else it is already promised to. That needs a window, and a booking
   * does not always carry one — only Round Trip and Hire-a-Driver are given a
   * `tripEndDate` by the apps. Three shapes, deliberately:
   *
   *   multi-day  `tripEndDate` falls on a later day than `travelDate`: the
   *              whole span, first day 00:00 to last day 23:59. A car away in
   *              Mumbai for three days is not available on the middle one.
   *   hourly     same day and `durationHours` is set (Local, same-day Hire):
   *              exactly that many hours from pickup, so a 4-hour package at
   *              08:00 still leaves the evening free.
   *   whole day  everything else, which in practice is One Way. There is no
   *              end time to work from and an outstation drop is not a
   *              two-hour errand, so the day is treated as spent.
   *
   * All of it in IST wall-clock, because that is what the stored strings mean.
   * `null` when the booking has no usable date — an undated booking cannot
   * clash with anything and must not block a vendor.
   */
  private bookingWindow(b: any): { start: Date; end: Date } | null {
    const dayStart = this.istInstant(b?.travelDate, '', 0, 0);
    if (!dayStart) return null;
    const dayEnd = this.istInstant(b?.travelDate, '', 23, 59);

    const end = this.istInstant(b?.tripEndDate, b?.tripEndTime, 23, 59);
    // A later calendar day — compare the stored UTC-midnight dates, not the
    // instants, so a 23:59 end does not read as "the next day".
    if (end && b?.tripEndDate) {
      const a = new Date(b.travelDate);
      const z = new Date(b.tripEndDate);
      const laterDay =
        Date.UTC(z.getUTCFullYear(), z.getUTCMonth(), z.getUTCDate()) >
        Date.UTC(a.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate());
      if (laterDay) return { start: dayStart, end };
    }

    const hours = Math.max(0, Number(b?.durationHours) || 0);
    if (hours > 0) {
      const start = this.pickupInstant(b) || dayStart;
      return { start, end: new Date(start.getTime() + hours * 60 * 60 * 1000) };
    }

    return { start: dayStart, end: dayEnd || dayStart };
  }

  /**
   * Strip contact details out of a booking's free-text `notes` for anyone who
   * is not the revealed driver.
   *
   * `notes` is shown to EVERY driver in the feed, the alert card and the
   * floating overlay, while the rider's number is supposed to reach only the
   * selected driver once the reveal window opens. The app used to append
   * "Contact: name, 9876543210" to notes, which bypassed that gate completely —
   * and those rows are already in the database, so fixing only the app would
   * leave every existing booking leaking.
   *
   * Deliberately narrow: the "Contact: …" segment the app wrote, and bare
   * 10-digit Indian mobile numbers a rider may have typed themselves. It must
   * not eat ordinary text like "6 seater" or a 4-digit flight number.
   */
  private redactContactFromNotes(notes?: string): string {
    let out = (notes || '').toString();
    if (!out) return out;
    // The segment the app appended, up to the next bullet separator.
    out = out.replace(/Contact:\s*[^•|]*/gi, '').trim();
    // Any bare Indian mobile number left in free text.
    out = out.replace(/(?<!\d)(?:\+?91[-\s]?)?[6-9]\d{9}(?!\d)/g, '[hidden]');
    // Tidy up separators left behind by the removals.
    return out.replace(/\s*•\s*•\s*/g, ' • ').replace(/^\s*•\s*|\s*•\s*$/g, '').trim();
  }

  /**
   * Whether the driver↔customer phone numbers may be shown for this booking yet.
   * Hidden until `contactRevealHoursBeforePickup` hours before pickup (admin setting).
   * 0 hours = always revealed; an unparseable pickup time also reveals (don't block).
   */
  private contactRevealed(booking: any, revealHours: number): boolean {
    if (!revealHours || revealHours <= 0) return true;
    const pickup = this.pickupInstant(booking);
    if (!pickup) return true;
    return Date.now() >= pickup.getTime() - revealHours * 3600000;
  }

  /**
   * Whether the two sides may still see each other's number.
   *
   * The reveal window opens it; the END OF THE TRIP closes it again. Once a
   * booking is completed, cancelled or expired neither party has a reason to
   * keep the other on speed-dial, so the number is withheld from the API
   * response rather than merely hidden by the app — the customer's booking
   * list, the customer's booking detail and the driver's applications list
   * all read this one helper.
   *
   * Deliberately separate from contactRevealed(), which also gates whether a
   * trip may START: a finished trip must not be able to affect that.
   */
  private contactVisible(booking: any, revealHours: number): boolean {
    const status = String(booking?.status ?? '');
    if (
      status === CustomerBookingStatus.COMPLETED ||
      status === CustomerBookingStatus.CANCELLED ||
      status === CustomerBookingStatus.EXPIRED
    ) {
      return false;
    }
    return this.contactRevealed(booking, revealHours);
  }

  /**
   * Throw unless the trip is close enough to start. Same window as the contact
   * reveal (`contactRevealHoursBeforePickup`), so "you can see the number" and
   * "you can start the trip" happen together instead of the driver being able to
   * kick off a trip days ahead of the booking.
   *
   * Fails OPEN when the pickup time can't be read or the setting is 0 - never
   * block a legitimate trip because of an unparseable date.
   */
  private async assertTripWindowOpen(booking: any): Promise<void> {
    const revealHours = await this.getContactRevealHours();
    if (this.contactRevealed(booking, revealHours)) return;
    const pickup = this.pickupInstant(booking);
    const when = pickup
      ? ` It opens ${revealHours} hour${revealHours === 1 ? '' : 's'} before pickup.`
      : '';
    throw new BadRequestException(`This trip can't be started yet.${when}`);
  }

  private async getContactRevealHours(): Promise<number> {
    const s: any = await this.settings.getSettings();
    return s?.contactRevealHoursBeforePickup ?? 1;
  }

  /**
   * The story of one booking, in the order it happened.
   *
   * Every step here is a timestamp the booking already carried — nothing new
   * is written, it was simply never shown. A rider looking at an old trip
   * could see THAT it was confirmed but not when, by whom, or how long the
   * driver took to accept.
   *
   * Steps with no timestamp are left out rather than listed as pending, so
   * the list is a record of what happened, not a checklist.
   */
  private static buildTimeline(b: any): Array<{ key: string; label: string; at: Date; note?: string }> {
    const steps: Array<{ key: string; label: string; at?: Date | null; note?: string }> = [];

    steps.push({ key: 'booked', label: 'Booking placed', at: b.createdAt });

    // The first driver to apply — offers carry their own createdAt.
    const applied = (b.offers ?? [])
      .map((o: any) => o.createdAt)
      .filter(Boolean)
      .sort((x: any, y: any) => new Date(x).getTime() - new Date(y).getTime())[0];
    if (applied) {
      const n = (b.offers ?? []).length;
      steps.push({
        key: 'accepted',
        label: 'Driver accepted',
        at: applied,
        note: n > 1 ? `${n} drivers accepted` : undefined,
      });
    }

    if (b.confirmedAt) {
      const who = b.confirmedBy === 'customer'
        ? 'You chose this driver'
        : b.confirmedBy === 'admin_phone'
          ? 'Assigned by Gora to a driver directly'
          : 'Assigned by the Gora team';
      steps.push({
        key: 'confirmed',
        label: 'Driver confirmed',
        at: b.confirmedAt,
        note: `${who}${b.driverSnapshot?.name ? ' — ' + b.driverSnapshot.name : ''}`,
      });
    }

    if (b.driverArrivedAt) steps.push({ key: 'arrived', label: 'Driver reached the pickup', at: b.driverArrivedAt });
    if (b.startedAt) steps.push({ key: 'started', label: 'Trip started', at: b.startedAt, note: 'Your OTP was verified' });
    if (b.completedAt) steps.push({ key: 'completed', label: 'Trip completed', at: b.completedAt, note: 'Your OTP was verified' });
    if (b.cancelledAt) {
      steps.push({
        key: 'cancelled',
        label: 'Booking cancelled',
        at: b.cancelledAt,
        note: [b.cancelledBy ? `by the ${b.cancelledBy}` : '', b.cancelReason].filter(Boolean).join(' — ') || undefined,
      });
    }

    return steps
      .filter((s): s is { key: string; label: string; at: Date; note?: string } => !!s.at)
      .sort((x, y) => new Date(x.at).getTime() - new Date(y.at).getTime());
  }

  private async withOfferProfiles(booking: any) {
    const cancellationPolicy = CustomerBookingsService.CANCELLATION_POLICY;
    // Surface an active trip OTP to the customer only; strip the raw stored fields.
    const otpActive = booking.tripOtp && booking.tripOtpExpiresAt && new Date(booking.tripOtpExpiresAt).getTime() > Date.now();
    const tripOtp = otpActive ? booking.tripOtp : '';
    const tripOtpAction = otpActive ? booking.tripOtpAction : '';
    delete booking.tripOtp; delete booking.tripOtpExpiresAt;
    booking = { ...booking, tripOtp, tripOtpAction, timeline: CustomerBookingsService.buildTimeline(booking) };
    // Hide the assigned driver's phone from the customer until the reveal window
    // (admin: contactRevealHoursBeforePickup). The driver's name/vehicle still show.
    const revealHours = await this.getContactRevealHours();
    const revealed = this.contactVisible(booking, revealHours);
    if (booking.driverSnapshot && booking.selectedDriverId) {
      booking = {
        ...booking,
        driverSnapshot: { ...booking.driverSnapshot, phone: revealed ? (booking.driverSnapshot.phone || '') : '' },
        contactLocked: !revealed,
        contactRevealHours: revealHours,
      };
    }
    const ids = (booking.offers ?? []).map((o: any) => o.driverId);
    if (!ids.length) return { ...booking, offers: [], cancellationPolicy };
    const drivers = await this.userModel
      .find({ _id: { $in: ids } })
      .select('fullName agencyName profileImage rating totalRatings mobile city vehicles membershipType isVerified createdAt')
      .lean();
    const byId = new Map(drivers.map((d: any) => [d._id.toString(), d]));
    // The customer must NEVER see wallet balances — only profile + quote.
    const offers = (booking.offers ?? [])
      .filter((o: any) => o.status !== 'released')
      .map((o: any) => {
        const d: any = byId.get(o.driverId.toString()) || {};
        return {
          offerId: o._id,
          driverId: o.driverId,
          name: d.agencyName || d.fullName || 'Driver',
          profileImage: d.profileImage || '',
          rating: d.rating || 0,
          totalRatings: d.totalRatings || 0,
          isVerified: d.isVerified || false,
          city: d.city || '',
          memberSince: d.createdAt ? new Date(d.createdAt).getFullYear() : null,
          quotedFare: o.quotedFare,
          vehicle: o.vehicle,
          vehicleNumber: o.vehicleNumber,
          vehicleImage: o.vehicleImage || '',
          farePerSeat: o.farePerSeat || 0,
          seatsAvailable: o.seatsAvailable || 0,
          message: o.message,
          status: o.status,
        };
      });
    return { ...booking, offers, cancellationPolicy };
  }

  async selectDriver(customerId: string, id: string, offerId: string) {
    const booking = await this.bookingModel.findById(id);
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.customerId.toString() !== customerId) throw new ForbiddenException('Not your booking');
    if (booking.status !== CustomerBookingStatus.OPEN) {
      throw new BadRequestException('This booking is no longer open');
    }
    const chosen: any = booking.offers.find((o: any) => o._id.toString() === offerId);
    if (!chosen) throw new NotFoundException('Offer not found');

    // Atomically claim the OPEN → CONFIRMED transition so only ONE select (and
    // not a concurrent cancel/expiry) can settle/release these holds.
    const claimed = await this.bookingModel.findOneAndUpdate(
      { _id: booking._id, status: CustomerBookingStatus.OPEN },
      { $set: { status: CustomerBookingStatus.CONFIRMED } },
    );
    if (!claimed) throw new BadRequestException('This booking is no longer open');

    // Selected driver's hold → settlement; every other applicant's hold → released.
    await this.settleHold(chosen.driverId, chosen.holdAmount, booking._id);
    chosen.status = 'selected';
    for (const o of booking.offers as any[]) {
      if (o._id.toString() !== offerId && o.status === 'applied') {
        await this.releaseHold(o.driverId, o.holdAmount, booking._id);
        o.status = 'released';
      }
    }

    const driver = await this.userModel
      .findById(chosen.driverId)
      .select('fullName agencyName mobile rating')
      .lean();

    booking.selectedDriverId = chosen.driverId;
    booking.finalFare = chosen.quotedFare || booking.estimatedFare;
    booking.status = CustomerBookingStatus.CONFIRMED;
    booking.confirmedAt = new Date();
    booking.confirmedBy = 'customer';
    booking.driverSnapshot = {
      name: (driver as any)?.agencyName || (driver as any)?.fullName || 'Driver',
      phone: (driver as any)?.mobile || '',
      vehicle: chosen.vehicle,
      vehicleNumber: chosen.vehicleNumber,
      rating: (driver as any)?.rating || 0,
    };
    await booking.save();

    this.notifications.notifyUser(chosen.driverId, '🎉 You got the booking!',
      `Customer selected you for ${booking.bookingId}. Contact & start the trip.`,
      { type: 'customer_booking_selected', bookingId: booking.bookingId }).catch(() => {});
    this.notifications.notifyUser(booking.customerId, '✅ Booking Confirmed',
      `Your ${booking.serviceType} booking is confirmed with ${booking.driverSnapshot.name}.`,
      { type: 'customer_booking_confirmed', bookingId: booking.bookingId }).catch(() => {});

    return { message: 'Driver selected — booking confirmed', data: booking };
  }

  /**
   * Customer edits an OPEN booking. Because drivers quoted against the OLD trip
   * details, every existing hold is released and their offers cleared, so they
   * can re-apply for the updated request.
   */
  async updateByCustomer(customerId: string, id: string, dto: UpdateCustomerBookingDto) {
    const booking = await this.bookingModel.findById(id);
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.customerId.toString() !== customerId) throw new ForbiddenException('Not your booking');
    if (booking.status !== CustomerBookingStatus.OPEN) {
      throw new BadRequestException('Only an open booking (no driver selected yet) can be edited');
    }

    // Release every current applicant — their quote was for the old details.
    for (const o of booking.offers as any[]) {
      if (o.status === 'applied') {
        await this.releaseHold(o.driverId, o.holdAmount, booking._id);
        this.notifications.notifyUser(o.driverId, 'Booking Updated',
          `Booking ${booking.bookingId} was edited by the customer. Your hold is released — review and re-apply.`,
          { type: 'customer_booking_updated', bookingId: booking.bookingId }).catch(() => {});
      }
    }
    booking.offers = [] as any;

    // Apply the editable fields (serviceType stays fixed).
    if (dto.subType !== undefined) booking.subType = dto.subType;
    // Editing can switch the fare (Best Price <-> All Inclusive), and that
    // decides whether the driver may add a toll at the end — so keep it in step.
    if ((dto as any).fareMode !== undefined) booking.fareMode = (dto as any).fareMode;
    else if (dto.subType !== undefined || dto.notes !== undefined) {
      booking.fareMode = CustomerBookingsService.resolveFareMode({
        subType: dto.subType ?? booking.subType,
        notes: dto.notes ?? booking.notes,
      });
    }
    if (dto.pickup !== undefined) booking.pickup = dto.pickup as any;
    if (dto.drop !== undefined) booking.drop = dto.drop as any;
    if (dto.stops !== undefined) booking.stops = dto.stops as any;
    if (dto.pickupCity !== undefined) booking.pickupCity = dto.pickupCity;
    if (dto.dropCity !== undefined) booking.dropCity = dto.dropCity;
    if (dto.travelTime !== undefined) booking.travelTime = dto.travelTime;
    if (dto.tripEndDate !== undefined) {
      // Same rule as on create: a trip with no return leg stores no end date,
      // so an edit cannot put one back on a one-way booking either.
      booking.tripEndDate = CustomerBookingsService.tripEndFor({
        serviceType: booking.serviceType,
        subType: dto.subType ?? booking.subType,
        tripEndDate: dto.tripEndDate,
      }) as any;
    }
    if (dto.tripEndTime !== undefined) booking.tripEndTime = dto.tripEndTime;
    if (dto.passengers !== undefined) booking.passengers = dto.passengers;
    if (dto.vehicleType !== undefined) booking.vehicleType = dto.vehicleType;
    if (dto.durationHours !== undefined) booking.durationHours = dto.durationHours;
    if (dto.notes !== undefined) booking.notes = dto.notes;
    // Who the driver rings can change with the trip — the same field create()
    // writes, so an edit is not a second way of losing it. Left alone when the
    // edit does not mention it, so changing the passenger count cannot wipe it.
    if (dto.contactName !== undefined) booking.contactName = (dto.contactName ?? '').trim();
    if (dto.contactMobile !== undefined) booking.contactMobile = (dto.contactMobile ?? '').trim();
    if (dto.estimatedFare !== undefined) booking.estimatedFare = dto.estimatedFare;
    if (dto.estimatedDistance !== undefined) booking.estimatedDistance = dto.estimatedDistance;
    // Pricing snapshots (round-trip km + Local hourly) must follow an edit too.
    if (dto.dailyKmLimit !== undefined) booking.dailyKmLimit = dto.dailyKmLimit;
    if (dto.extraKmPrice !== undefined) booking.extraKmPrice = dto.extraKmPrice;
    if (dto.includedKm !== undefined) booking.includedKm = dto.includedKm;
    // Changing the trip can change the rate it is priced at, and the invoice
    // prints this, so it has to follow the edit like the other snapshots.
    if (dto.ratePerKm !== undefined) booking.ratePerKm = dto.ratePerKm;
    if (dto.packageHours !== undefined) booking.packageHours = dto.packageHours;
    if (dto.extraHourPrice !== undefined) booking.extraHourPrice = dto.extraHourPrice;
    if (dto.travelDate !== undefined) {
      const td = dto.travelDate ? new Date(dto.travelDate) : undefined;
      booking.travelDate = td as any;
      booking.expiresAt = td
        ? new Date(td.getTime() + 24 * 60 * 60 * 1000)
        : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    }
    // Back to the top of the partner feed — the drivers whose holds we just
    // released are being asked to look again, so the card has to be where they
    // will see it.
    booking.bumpedAt = new Date();
    await booking.save();

    // Re-notify eligible drivers about the refreshed request.
    this.notifyEligibleDrivers(booking).catch(() => {});
    return { message: 'Booking updated', data: booking };
  }

  async cancelByCustomer(customerId: string, id: string, reason?: string) {
    const booking = await this.bookingModel.findById(id);
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.customerId.toString() !== customerId) throw new ForbiddenException('Not your booking');
    // Atomically claim the cancel so a concurrent select/expiry can't also run.
    // findOneAndUpdate returns the PRE-update doc, so `claimed.status` is the prior status.
    const claimed = await this.bookingModel.findOneAndUpdate(
      { _id: booking._id, status: { $in: [CustomerBookingStatus.OPEN, CustomerBookingStatus.CONFIRMED, CustomerBookingStatus.ONGOING] } },
      { $set: { status: CustomerBookingStatus.CANCELLED } },
    );
    if (!claimed) throw new BadRequestException('Booking already closed');
    const priorStatus = claimed.status;

    // Re-fetch AFTER the claim so we act on the final offer set (an offer pushed
    // just before the claim is included; no new offer can arrive now that the
    // status is terminal, so this save() can't drop a concurrent offer).
    const fresh = await this.bookingModel.findById(id).select('+tripOtp +tripOtpAction +tripOtpExpiresAt');
    if (fresh) {
      // Release every still-held application (not yet in final settlement).
      for (const o of fresh.offers as any[]) {
        if (o.status === 'applied') {
          await this.releaseHold(o.driverId, o.holdAmount, fresh._id);
          o.status = 'released';
          this.notifications.notifyUser(o.driverId, 'Booking Cancelled',
            `Booking ${fresh.bookingId} was cancelled — your commitment hold has been released.`,
            { type: 'customer_booking_cancelled', bookingId: fresh.bookingId }).catch(() => {});
        }
      }
      // The customer cancelled an already-confirmed/ongoing trip: the selected
      // driver is blameless, so refund their settled commitment.
      if (priorStatus === CustomerBookingStatus.CONFIRMED || priorStatus === CustomerBookingStatus.ONGOING) {
        const sel = (fresh.offers as any[]).find((o) => o.status === 'selected');
        if (sel && sel.holdAmount > 0) {
          await this.refundToWallet(sel.driverId, sel.holdAmount, fresh._id, 'Commitment refunded — booking cancelled by customer');
        }
      }
      fresh.status = CustomerBookingStatus.CANCELLED;
      fresh.cancelledAt = new Date();
      fresh.cancelledBy = 'customer';
      fresh.cancelReason = reason || '';
      fresh.tripOtp = undefined as any;
      fresh.tripOtpAction = undefined as any;
      fresh.tripOtpExpiresAt = undefined as any;
      await fresh.save();
    }

    // The trip never completed, so no fare was earned: whatever the customer
    // prepaid goes back to their wallet. Runs after the save() above so it reads
    // the final advance fields, and is a no-op when nothing was prepaid.
    await this.refundAdvanceToCustomer(booking._id, 'you cancelled this booking');

    if (claimed.selectedDriverId) {
      this.notifications.notifyUser(claimed.selectedDriverId, 'Booking Cancelled',
        `Booking ${claimed.bookingId} was cancelled by the customer.`,
        { type: 'customer_booking_cancelled', bookingId: claimed.bookingId }).catch(() => {});
    }
    return { message: 'Booking cancelled', data: fresh ?? claimed };
  }

  async rate(customerId: string, id: string, dto: RateBookingDto) {
    const booking = await this.bookingModel.findById(id);
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.customerId.toString() !== customerId) throw new ForbiddenException('Not your booking');
    if (booking.status !== CustomerBookingStatus.COMPLETED) {
      throw new BadRequestException('You can rate only after the trip is completed');
    }
    if (booking.rating && booking.rating > 0) {
      throw new BadRequestException('You have already rated this trip');
    }
    booking.rating = Math.max(0, Math.min(5, dto.rating));
    booking.review = dto.review || '';
    await booking.save();

    // Fold into the driver's aggregate rating.
    if (booking.selectedDriverId) {
      const driver = await this.userModel.findById(booking.selectedDriverId).select('rating totalRatings');
      if (driver) {
        const total = (driver.totalRatings || 0) + 1;
        const avg = ((driver.rating || 0) * (driver.totalRatings || 0) + booking.rating) / total;
        await this.userModel.updateOne({ _id: driver._id }, { $set: { rating: avg, totalRatings: total } });
      }
    }
    return { message: 'Thanks for your feedback', data: booking };
  }

  // ─── Driver / vendor side ──────────────────────────────────────────────────

  /** Open bookings a driver can apply to (not their own, not expired, city match). */
  async listAvailable(driverId: string, serviceType?: string, query: any = {}) {
    const driver = await this.userModel
      .findById(driverId)
      .select('isGolden membershipType membershipExpiresAt')
      .lean();
    // Everyone can SEE customer-app bookings; only Golden members can ACCEPT them.
    // `canAccept` drives whether the app shows the Accept button or a
    // "Golden membership required" note in its place.
    const canAccept = this.isGoldenActive(driver);
    // A booking that is no longer open stays in the feed (with its stamp) for 7
    // days, whatever ended it — booked, finished, cancelled or expired.
    //
    // This used to list only CONFIRMED/ONGOING/COMPLETED and key the window off
    // `confirmedAt`, which meant a booking nobody took vanished the moment the
    // expiry cron flipped it to EXPIRED — i.e. 24h after its travel date, since
    // `expiresAt` is travelDate + 24h. To a driver that read as "history only
    // goes back a day".
    //
    // The window is keyed off travelDate (with confirmedAt as a fallback,
    // because an EXPIRED booking never gets a confirmedAt) so every status is
    // retained by the same rule the requirements feed uses.
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const statusCond = {
      $or: [
        { status: CustomerBookingStatus.OPEN },
        {
          status: {
            $in: [
              CustomerBookingStatus.CONFIRMED,
              CustomerBookingStatus.ONGOING,
              CustomerBookingStatus.COMPLETED,
              CustomerBookingStatus.CANCELLED,
              CustomerBookingStatus.EXPIRED,
            ],
          },
          $or: [{ travelDate: { $gte: sevenDaysAgo } }, { confirmedAt: { $gte: sevenDaysAgo } }],
        },
      ],
    };
    const filter: any = {
      customerId: { $ne: new Types.ObjectId(driverId) },
      $and: [statusCond],
    };
    if (serviceType) filter.serviceType = serviceType;
    // No "my cities" narrowing — same reason as the requirements and
    // available-vehicles feeds: the screen that set those cities is gone, so
    // the stored value must not keep hiding bookings from people.
    // Paged, not a flat limit(100). The cap meant booking 101 onwards simply
    // never reached the driver — no error, no "load more", it just was not
    // there. The feed now pages like the requirements feed beside it, so
    // scrolling keeps pulling the next slice.
    const { page, limit, skip } = getPaginationParams({ ...query, limit: query.limit ?? 50 });
    const [bookings, total] = await Promise.all([
      // Newest FIRST POSTED **or** most recently edited — see
      // CustomerBooking.bumpedAt.
      this.bookingModel.find(filter).sort({ bumpedAt: -1 }).skip(skip).limit(limit).lean(),
      this.bookingModel.countDocuments(filter),
    ]);
    const uid = driverId;
    // Hide other drivers' quotes; only flag whether THIS driver already applied.
    const data = await Promise.all(
      bookings.map(async (b: any) => {
        // Show what the driver would actually take home if they accept, not the
        // customer's bill — otherwise the feed advertises a number they never get.
        // Nothing is held yet, so this is quoted at today's commission rate; the
        // real figure is frozen onto their offer the moment they accept.
        const { due } = await this.platformDueFor(b);
        return {
          ...b,
          // Nobody browsing the feed is the selected driver yet, so the rider's
          // contact never belongs here.
          notes: this.redactContactFromNotes(b.notes),
          contactName: '',
          contactMobile: '',
          offerCount: (b.offers ?? []).filter((o: any) => o.status !== 'released').length,
          alreadyApplied: (b.offers ?? []).some((o: any) => o.driverId.toString() === uid && o.status !== 'released'),
          platformDue: due,
          driverEarning: this.driverEarningFor(b.finalFare || b.estimatedFare || 0, due),
          // Per-item so it survives the response interceptor (which keeps only `data`).
          canAccept,
          offers: undefined,
        };
      }),
    );
    // `canAccept` also rides on each item (see above) because the response
    // interceptor keeps only `data` and `meta`.
    return { message: 'Available bookings', ...buildPaginatedResult(data, total, page, limit), canAccept, goldenRequired: !canAccept };
  }

  async apply(driverId: string, id: string, dto: ApplyBookingDto) {
    const booking = await this.bookingModel.findById(id);
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status !== CustomerBookingStatus.OPEN) {
      throw new BadRequestException('This booking is no longer open');
    }
    if (booking.customerId.toString() === driverId) {
      throw new BadRequestException('You cannot apply to your own booking');
    }
    const dId = new Types.ObjectId(driverId);
    // Duplicate-application guard: one active offer per driver per booking.
    if (booking.offers.some((o: any) => o.driverId.toString() === driverId && o.status !== 'released')) {
      throw new BadRequestException('You have already applied to this booking');
    }

    // Car Pooling: the driver quotes a per-seat fare; the total = perSeat × seats.
    const seats = booking.passengers || 1;
    let fare = dto.quotedFare && dto.quotedFare > 0 ? dto.quotedFare : booking.estimatedFare;
    if (booking.serviceType === 'car_pool' && dto.farePerSeat && dto.farePerSeat > 0) {
      fare = Math.round(dto.farePerSeat * seats);
    }
    // What this driver owes the platform if they win: commission + GST. It is
    // held now and only actually taken when an admin assigns the booking.
    const { commission, gst, due } = await this.platformDueFor(booking, fare);
    const holdAmount = due;

    // Hold first (atomic on the wallet), then attempt an ATOMIC conditional push:
    // the offer is only added if the booking is still OPEN and this driver has no
    // active (non-released) offer. This closes the concurrent double-hold / double
    // -apply / status-revert races that a load→mutate→save() would allow.
    const held = await this.holdFunds(dId, holdAmount, booking._id);
    if (!held) {
      // The hold failed, so read back what they actually have and send the
      // exact shortfall. The app opens Add Money with this already filled in —
      // asking a driver to work it out from the sentence is how they top up the
      // wrong amount and the accept fails a second time.
      const d: any = await this.userModel.findById(dId).select('walletBalance').lean();
      const balance = Math.max(0, Math.round(d?.walletBalance || 0));
      throw new BadRequestException({
        message:
          `You need ₹${holdAmount} in your wallet to accept this booking ` +
          `(₹${commission} commission + ₹${gst} GST). Please recharge and try again.`,
        errors: {
          code: 'WALLET_TOPUP_REQUIRED',
          required: holdAmount,
          balance,
          shortfall: Math.max(0, holdAmount - balance),
        },
      });
    }

    const offer = {
      driverId: dId,
      quotedFare: fare,
      holdAmount,
      vehicle: dto.vehicle || '',
      vehicleNumber: dto.vehicleNumber || '',
      vehicleImage: dto.vehicleImage || '',
      message: dto.message || '',
      farePerSeat: dto.farePerSeat || 0,
      seatsAvailable: dto.seatsAvailable || 0,
      status: 'applied',
    };
    const pushed = await this.bookingModel.findOneAndUpdate(
      {
        _id: booking._id,
        status: CustomerBookingStatus.OPEN,
        offers: { $not: { $elemMatch: { driverId: dId, status: { $ne: 'released' } } } },
      },
      { $push: { offers: offer as any } },
    );
    if (!pushed) {
      // Booking closed or a concurrent apply won the race — roll the hold back.
      await this.releaseHold(dId, holdAmount, booking._id);
      throw new BadRequestException('This booking is no longer open, or you have already applied.');
    }

    this.notifications.notifyUser(booking.customerId, '🚕 New Offer Received',
      `A driver applied for your ${booking.serviceType} booking ${booking.bookingId}.`,
      { type: 'customer_booking_offer', bookingId: booking.bookingId }).catch(() => {});

    return { message: 'Applied successfully', data: { holdAmount } };
  }

  /** A user is an active Golden member (flag or tier, and not expired). */
  private isGoldenActive(u: any): boolean {
    if (!u) return false;
    const golden = u.isGolden === true || u.membershipType === 'golden';
    if (!golden) return false;
    if (u.membershipExpiresAt && new Date(u.membershipExpiresAt) <= new Date()) return false;
    return true;
  }

  /**
   * Golden driver/vendor ACCEPTS an open booking → registers their interest only.
   * It does NOT assign the driver: the booking stays OPEN and an admin later picks
   * one of the accepted drivers to assign (see `adminAssign`). Nothing is held or
   * charged — the driver only needs the admin-set minimum wallet balance to be
   * eligible. Multiple drivers can accept the same booking.
   */
  async acceptDirect(
    driverId: string,
    id: string,
    selection?: { vehicle?: string; vehicleNumber?: string; vehicleImage?: string; driverName?: string; driverPhone?: string },
  ) {
    const driver = await this.userModel
      .findById(driverId)
      .select('isGolden membershipType membershipExpiresAt fullName agencyName mobile rating walletBalance')
      .lean();
    if (!this.isGoldenActive(driver)) {
      throw new ForbiddenException('Only Golden members can accept customer bookings.');
    }

    // Eligibility only: the driver must keep a minimum wallet balance (set by
    // admin). Nothing is deducted or held.
    const settings: any = await this.settings.getSettings();
    const minWallet = Math.max(0, Math.round(settings?.minWalletToAccept || 0));
    const balance = (driver as any)?.walletBalance || 0;
    if (minWallet > 0 && balance < minWallet) {
      const have = Math.max(0, Math.round(balance));
      throw new BadRequestException({
        message:
          `A minimum wallet balance of ₹${minWallet} is required to accept bookings. Your balance is ₹${have}. Please recharge.`,
        errors: {
          code: 'WALLET_TOPUP_REQUIRED',
          required: minWallet,
          balance: have,
          shortfall: Math.max(0, minWallet - have),
        },
      });
    }

    const booking = await this.bookingModel.findById(id);
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status !== CustomerBookingStatus.OPEN) throw new BadRequestException('This booking is no longer open');
    if (booking.customerId.toString() === driverId) throw new BadRequestException('You cannot accept your own booking');

    // The chosen vehicle & driver must be admin-approved in this driver's garage.
    await this.assertApprovedSelection(driverId, selection);
    // ...and must not already be out on another trip at the same hours.
    await this.assertNoDoubleBooking(driverId, booking, selection);

    const dId = new Types.ObjectId(driverId);
    const fare = booking.estimatedFare || 0;

    // The platform's cut if this driver wins: commission + GST. It is HELD now
    // (so they can't accept more work than their wallet covers) and only actually
    // taken when an admin assigns the booking to them.
    const { commission, gst, due } = await this.platformDueFor(booking, fare);
    if (due > 0) {
      const held = await this.holdFunds(dId, due, booking._id);
      if (!held) {
        // Read back what they actually have and send the exact shortfall, the
        // same as the other two wallet gates. The app opens Add Money with this
        // already filled in — asking a driver to work it out from the sentence
        // is how they top up the wrong amount and the accept fails a second time.
        const d: any = await this.userModel.findById(dId).select('walletBalance').lean();
        const have = Math.max(0, Math.round(d?.walletBalance || 0));
        throw new BadRequestException({
          message:
            `You need ₹${due} in your wallet to accept this booking ` +
            `(₹${commission} commission + ₹${gst} GST). Please recharge and try again.`,
          errors: {
            code: 'WALLET_TOPUP_REQUIRED',
            required: due,
            balance: have,
            shortfall: Math.max(0, due - have),
          },
        });
      }
    }

    // Register interest with an ATOMIC conditional push: the offer is added only
    // if the booking is still OPEN and this driver has no active offer already.
    const offer = {
      driverId: dId,
      quotedFare: fare,
      holdAmount: due,
      vehicle: selection?.vehicle || '',
      vehicleNumber: selection?.vehicleNumber || '',
      vehicleImage: selection?.vehicleImage || '',
      assignedDriverName: selection?.driverName || '',
      assignedDriverPhone: selection?.driverPhone || '',
      message: '',
      farePerSeat: 0,
      seatsAvailable: 0,
      status: 'applied',
    };
    // Local (in-city hourly): accept = INSTANT assign to this driver. There's no
    // admin-assign step for Local — the first Golden driver to accept gets it and
    // the booking is confirmed straight away. Atomic OPEN→CONFIRMED so a concurrent
    // accept loses the race cleanly.
    if (booking.subType === 'Local') {
      const snapshot = {
        name: selection?.driverName || (driver as any)?.agencyName || (driver as any)?.fullName || 'Driver',
        phone: selection?.driverPhone || (driver as any)?.mobile || '',
        vehicle: selection?.vehicle || booking.vehicleType || '',
        vehicleNumber: selection?.vehicleNumber || '',
        rating: (driver as any)?.rating || 0,
      };
      const claimed = await this.bookingModel.findOneAndUpdate(
        { _id: booking._id, status: CustomerBookingStatus.OPEN },
        {
          $set: {
            status: CustomerBookingStatus.CONFIRMED,
            selectedDriverId: dId,
            confirmedAt: new Date(),
            confirmedBy: 'admin',
            finalFare: fare,
            driverSnapshot: snapshot,
            assignedDriverPhone: this.phoneLast10(snapshot.phone),
          },
          $push: { offers: { ...offer, status: 'selected' } as any },
        },
      );
      if (!claimed) {
        // We took the commitment before claiming; another driver won the race,
        // so give it straight back rather than leaving it stuck in `held`.
        await this.releaseHold(dId, due, booking._id);
        throw new BadRequestException('This booking is no longer open, or you have already accepted it.');
      }

      // Local accept IS the assignment — there's no admin step afterwards, so the
      // commitment is taken for real now instead of sitting held forever.
      await this.settleHold(dId, due, booking._id);

      this.notifications.notifyUser(dId, '🎉 You got the booking!',
        `Local booking ${booking.bookingId} is assigned to you. Contact the customer and start the trip.`,
        { type: 'customer_booking_selected', bookingId: booking.bookingId }).catch(() => {});
      this.notifyAssignedDriverByPhone(
        { bookingId: booking.bookingId, assignedDriverPhone: snapshot.phone },
        dId?.toString(),
      ).catch(() => {});
      this.notifications.notifyUser(booking.customerId, '✅ Booking Confirmed',
        `Your local booking ${booking.bookingId} is confirmed with ${snapshot.name}.`,
        { type: 'customer_booking_confirmed', bookingId: booking.bookingId }).catch(() => {});
      return { message: 'Booking confirmed — assigned to you', data: { accepted: true, confirmed: true } };
    }

    const pushed = await this.bookingModel.findOneAndUpdate(
      {
        _id: booking._id,
        status: CustomerBookingStatus.OPEN,
        offers: { $not: { $elemMatch: { driverId: dId, status: { $ne: 'released' } } } },
      },
      { $push: { offers: offer as any } },
    );
    if (!pushed) {
      // Same as above: the hold was taken before the conditional push, so it has
      // to come back when the push is rejected.
      await this.releaseHold(dId, due, booking._id);
      throw new BadRequestException('This booking is no longer open, or you have already accepted it.');
    }

    this.notifications.notifyUser(booking.customerId, '🚕 A driver accepted your booking',
      `A partner accepted your ${booking.serviceType} booking ${booking.bookingId}. Our team will assign the driver shortly.`,
      { type: 'customer_booking_offer', bookingId: booking.bookingId }).catch(() => {});

    return { message: 'Accepted — our team will assign the driver shortly', data: { accepted: true } };
  }

  // ─── Admin assignment ────────────────────────────────────────────────────────

  /**
   * Admin view of ONE customer booking with the full review of every driver who
   * accepted (rating, car/RC, membership, wallet, city, completed trips), so the
   * admin can compare and assign one.
   */
  async getAdminBookingDetail(id: string) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Booking not found');
    const booking: any = await this.bookingModel
      .findById(id)
      .populate('customerId', 'fullName mobile city')
      .populate('selectedDriverId', 'fullName mobile')
      .lean();
    if (!booking) throw new NotFoundException('Booking not found');

    const activeOffers = (booking.offers ?? []).filter((o: any) => o.status !== 'released');
    const ids = activeOffers.map((o: any) => o.driverId);
    let acceptedDrivers: any[] = [];
    if (ids.length) {
      const drivers = await this.userModel
        .find({ _id: { $in: ids } })
        .select('fullName agencyName profileImage mobile city rating totalRatings membershipType isGolden isVerified walletBalance businessCities documents')
        .lean();
      const byId = new Map(drivers.map((d: any) => [d._id.toString(), d]));
      acceptedDrivers = await Promise.all(
        activeOffers.map(async (o: any) => {
          const d: any = byId.get(o.driverId.toString()) || {};
          const rc: any = d.documents?.vehicleRc || {};
          const completedTrips = await this.bookingModel.countDocuments({
            selectedDriverId: d._id,
            status: CustomerBookingStatus.COMPLETED,
          }).catch(() => 0);
          return {
            offerId: o._id,
            driverId: o.driverId,
            name: d.agencyName || d.fullName || 'Driver',
            fullName: d.fullName || '',
            profileImage: d.profileImage || '',
            mobile: d.mobile || '',
            city: d.city || '',
            businessCities: d.businessCities || [],
            rating: d.rating || 0,
            totalRatings: d.totalRatings || 0,
            membershipType: d.membershipType || 'new',
            isGolden: !!d.isGolden,
            isVerified: !!d.isVerified,
            walletBalance: Math.round(d.walletBalance || 0),
            // The vehicle + driver the owner picked from their garage on accept.
            offerVehicle: o.vehicle || '',
            offerVehicleNumber: o.vehicleNumber || '',
            offerVehicleImage: o.vehicleImage || '',
            assignedDriverName: o.assignedDriverName || '',
            assignedDriverPhone: o.assignedDriverPhone || '',
            // Fallback identity/vehicle from the account's own KYC.
            vehicleNumber: rc.number || rc.documentNumber || '',
            vehicleRcImage: rc.image || '',
            completedTrips,
            status: o.status,
            acceptedAt: o.createdAt,
          };
        }),
      );
    }
    delete booking.offers;
    return { message: 'Booking detail', data: { ...booking, acceptedDrivers } };
  }

  /**
   * Admin assigns one of the accepted drivers to an OPEN booking → CONFIRMED.
   * The chosen driver's offer becomes 'selected', the rest 'released'. No wallet
   * holds are involved. Both the driver and the customer are notified.
   */
  /**
   * Admin assigns (or RE-assigns) a booking.
   *
   * Three ways in:
   *  1. `driverId` — one of the drivers who accepted. Their frozen commitment
   *     (commission + GST) is settled out of their wallet, as before.
   *  2. `driverPhone` — any number at all, even one nobody has registered with.
   *     Nothing accepted, so nothing is held or settled; the booking is simply
   *     stamped with that number and the driver sees it the moment they log in
   *     with it (matched by `assignedDriverPhone` in getMyApplications).
   *  3. Re-assign — the booking already has a driver. The previous one is
   *     refunded in full (they are being replaced, not cancelling on us) and
   *     the new assignment proceeds as 1 or 2.
   */
  async adminAssign(id: string, input: AdminAssignInput) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Booking not found');

    const driverId = (input?.driverId || '').trim();
    const driverPhone = this.phoneLast10(input?.driverPhone || '');
    if (!driverId && !driverPhone) {
      throw new BadRequestException('Pick a driver who accepted, or enter a phone number');
    }
    if (driverId && !Types.ObjectId.isValid(driverId)) throw new BadRequestException('Invalid driver');

    const booking = await this.bookingModel.findById(id);
    if (!booking) throw new NotFoundException('Booking not found');

    // Assign is only meaningful before the trip runs. Once it is ongoing or
    // finished, swapping the driver would rewrite history.
    const assignable = [CustomerBookingStatus.OPEN, CustomerBookingStatus.CONFIRMED];
    if (!assignable.includes(booking.status)) {
      throw new BadRequestException(`A ${booking.status} booking cannot be assigned`);
    }

    const chosen: any = driverId
      ? (booking.offers as any[]).find((o) => o.driverId.toString() === driverId && o.status !== 'released')
      : null;
    if (driverId && !chosen) throw new BadRequestException('That driver has not accepted this booking');

    // Claim the booking so a concurrent assign/cancel/expiry can't race us.
    const claimed = await this.bookingModel.findOneAndUpdate(
      { _id: booking._id, status: { $in: assignable } },
      { $set: { status: CustomerBookingStatus.CONFIRMED } },
    );
    if (!claimed) throw new BadRequestException('This booking is no longer assignable');

    // ── Re-assign: give the outgoing driver their money back ──────────────────
    const previous: any = (booking.offers as any[]).find((o) => o.status === 'selected');
    const replacingPrevious = previous && previous.driverId?.toString() !== driverId;
    if (replacingPrevious && previous.holdAmount > 0) {
      await this.refundToWallet(previous.driverId, previous.holdAmount, booking._id,
        `Commitment refunded — booking ${booking.bookingId} reassigned`);
      this.notifications.notifyUser(previous.driverId, 'Booking Reassigned',
        `Booking ${booking.bookingId} was reassigned by our team. Your commitment has been refunded.`,
        { type: 'customer_booking_reassigned', bookingId: booking.bookingId }).catch(() => {});
    }

    // ── Money for the incoming driver ────────────────────────────────────────
    if (chosen) {
      await this.settleHold(chosen.driverId, chosen.holdAmount, booking._id);
    }
    // Everyone still holding who is NOT the winner gets their hold back.
    for (const o of booking.offers as any[]) {
      const isWinner = chosen && o.driverId.toString() === chosen.driverId.toString();
      if (!isWinner && o.status === 'applied') {
        await this.releaseHold(o.driverId, o.holdAmount, booking._id);
      }
    }
    for (const o of booking.offers as any[]) {
      o.status = chosen && o.driverId.toString() === chosen.driverId.toString() ? 'selected' : 'released';
    }

    // ── Snapshot of who is actually driving ──────────────────────────────────
    if (chosen) {
      const driver: any = await this.userModel
        .findById(chosen.driverId)
        .select('fullName agencyName mobile rating documents')
        .lean();
      const rc: any = driver?.documents?.vehicleRc || {};
      booking.selectedDriverId = chosen.driverId;
      booking.finalFare = chosen.quotedFare || booking.estimatedFare;
      booking.driverSnapshot = {
        name: chosen.assignedDriverName || driver?.agencyName || driver?.fullName || 'Driver',
        phone: chosen.assignedDriverPhone || driver?.mobile || '',
        vehicle: chosen.vehicle || booking.vehicleType || '',
        vehicleNumber: chosen.vehicleNumber || rc.number || rc.documentNumber || '',
        rating: driver?.rating || 0,
      };
    } else {
      // Phone-only assignment. If that number already has an account, link it so
      // the trip shows under their login immediately; if not, the match happens
      // by phone the moment they register.
      const existing: any = await this.userModel
        .findOne({ mobile: new RegExp(`${driverPhone}$`) })
        .select('_id fullName agencyName rating documents')
        .lean();
      const rc: any = existing?.documents?.vehicleRc || {};
      booking.selectedDriverId = existing?._id ?? undefined;
      booking.finalFare = booking.finalFare || booking.estimatedFare;
      booking.driverSnapshot = {
        name: (input.driverName || '').trim() || existing?.agencyName || existing?.fullName || 'Driver',
        phone: driverPhone,
        vehicle: (input.vehicle || '').trim() || booking.vehicleType || '',
        vehicleNumber: (input.vehicleNumber || '').trim() || rc.number || rc.documentNumber || '',
        rating: existing?.rating || 0,
      };
    }

    booking.status = CustomerBookingStatus.CONFIRMED;
    booking.confirmedAt = booking.confirmedAt || new Date();
    booking.confirmedBy = booking.confirmedBy || 'admin_phone';
    booking.assignedDriverPhone = this.phoneLast10(booking.driverSnapshot.phone);
    await booking.save();

    if (chosen) {
      this.notifications.notifyUser(chosen.driverId, '🎉 You got the booking!',
        `Our team assigned booking ${booking.bookingId} to you. Contact the customer and start the trip.`,
        { type: 'customer_booking_selected', bookingId: booking.bookingId }).catch(() => {});
    }
    // The person who will actually drive (garage driver, or a phone-only assignee).
    this.notifyAssignedDriverByPhone(booking, chosen?.driverId?.toString()).catch(() => {});
    this.notifications.notifyUser(booking.customerId, '✅ Booking Confirmed',
      `Your ${booking.serviceType} booking is confirmed with ${booking.driverSnapshot.name}.`,
      { type: 'customer_booking_confirmed', bookingId: booking.bookingId }).catch(() => {});

    const verb = replacingPrevious ? 'reassigned' : 'assigned';
    return { message: `Driver ${verb} — booking confirmed`, data: booking };
  }

  /**
   * Tell the driver who will actually DRIVE the trip that it's been assigned.
   *
   * When a vendor assigns someone from their garage, the booking's offer belongs
   * to the VENDOR, so the "You got the booking!" push goes to the vendor's
   * account. The garage driver — the person who has to show up — got nothing and
   * had to notice the trip by opening My Bookings. If that number has an account,
   * notify it too. `excludeUserId` skips the case where the vendor assigned
   * themselves (they already got the vendor notification).
   */
  private async notifyAssignedDriverByPhone(booking: any, excludeUserId?: string) {
    try {
      const phone = this.phoneLast10(booking.assignedDriverPhone);
      if (!phone) return;
      const driver: any = await this.userModel
        .findOne({ mobile: new RegExp(`${phone}$`) })
        .select('_id')
        .lean();
      if (!driver) return; // not registered yet — they'll see it when they sign up
      if (excludeUserId && driver._id.toString() === excludeUserId.toString()) return;
      await this.notifications.notifyUser(
        driver._id,
        'New trip assigned to you',
        `Booking ${booking.bookingId} has been assigned to you. Open My Bookings to start the trip.`,
        { type: 'customer_booking_selected', bookingId: booking.bookingId },
      );
    } catch {
      // Best effort — never block an assignment because a push failed.
    }
  }

  async getMyApplications(driverId: string, serviceType?: string) {
    // Two ways a booking belongs to "my bookings":
    //  1. I accepted it (my offer is on it) — the owner/vendor account.
    //  2. I'm the driver the owner assigned, matched by my phone number — even if
    //     I only just installed the app and signed up with that number.
    const me: any = await this.userModel.findById(driverId).select('mobile').lean();
    const myPhone = this.phoneLast10(me?.mobile);
    const or: any[] = [{ 'offers.driverId': new Types.ObjectId(driverId) }];
    if (myPhone) or.push({ assignedDriverPhone: myPhone });

    const data = await this.bookingModel
      // Each screen asks for one kind of booking, the same way the Available
      // tab does - otherwise Hire a Driver lists cab offers too.
      .find({ $or: or, ...(serviceType ? { serviceType } : {}) })
      .sort({ createdAt: -1 })
      .populate('customerId', 'fullName mobile')
      .lean();
    // Reveal the customer's contact ONLY to the selected driver, AND only once the
    // reveal window opens (admin: contactRevealHoursBeforePickup before pickup).
    const revealHours = await this.getContactRevealHours();
    const mapped = data.map((b: any) => {
      const mine = (b.offers ?? []).find((o: any) => o.driverId.toString() === driverId);
      const assignedByPhone = !!myPhone && this.phoneLast10(b.assignedDriverPhone) === myPhone;
      const isSelected = (b.selectedDriverId && b.selectedDriverId.toString() === driverId) || assignedByPhone;
      const revealed = isSelected && this.contactVisible(b, revealHours);
      const c: any = b.customerId;
      const customer = revealed && c && typeof c === 'object'
        ? { name: c.fullName || 'Customer', mobile: c.mobile || '' }
        : null;
      // A driver assigned only by phone has no offer of their own — synthesize a
      // "selected" marker so the app lists the trip under their won bookings.
      const myOffer = mine || (assignedByPhone ? { status: 'selected' } : null);

      // What this driver takes home. `holdAmount` is the platform's cut
      // (commission + GST) frozen when they accepted, so a later change to the
      // commission % never rewrites what an existing booking pays out. A driver
      // assigned by phone has no offer, so fall back to the selected offer's cut.
      const selectedOffer = (b.offers ?? []).find((o: any) => o.status === 'selected');
      const platformDue = Math.max(0, Math.round(mine?.holdAmount ?? selectedOffer?.holdAmount ?? 0));
      const total = Math.round(b.finalFare || b.estimatedFare || 0);
      return {
        ...b,
        // Same gate as `customer` above: the rider's contact only once this
        // driver is selected AND the reveal window has opened.
        notes: revealed ? b.notes : this.redactContactFromNotes(b.notes),
        contactName: revealed ? (b.contactName || '') : '',
        contactMobile: revealed ? (b.contactMobile || '') : '',
        customerId: c && typeof c === 'object' ? c._id : c,
        customer,
        // Selected driver, but the number isn't shown yet → let the app explain why.
        contactLocked: isSelected && !revealed,
        contactRevealHours: revealHours,
        myOffer,
        // The driver-facing number: their payout, not the customer's bill.
        driverEarning: this.driverEarningFor(total, platformDue),
        platformDue,
        offers: undefined,
      };
    });
    return { message: 'My applications', data: mapped };
  }

  /** Last-10 digits of a phone (strips +91 / spaces), or '' if not 10 digits. */
  private phoneLast10(phone?: string): string {
    const d = (phone || '').replace(/\D/g, '').slice(-10);
    return d.length === 10 ? d : '';
  }

  /**
   * Can this user operate (start/track/complete/invoice) the booking? True for the
   * account that was selected (the owner who accepted) AND for the actual driver
   * the owner assigned — matched by phone, so a driver added by number can run the
   * trip from their own login even if they registered only after being assigned.
   */
  private async canOperateBooking(booking: any, userId: string): Promise<boolean> {
    if (booking.selectedDriverId && booking.selectedDriverId.toString() === userId) return true;
    const assigned = this.phoneLast10(booking.assignedDriverPhone || booking.driverSnapshot?.phone);
    if (!assigned) return false;
    const u: any = await this.userModel.findById(userId).select('mobile').lean();
    return this.phoneLast10(u?.mobile) === assigned;
  }

  private async assertSelectedDriver(booking: any, driverId: string) {
    if (!(await this.canOperateBooking(booking, driverId))) {
      throw new ForbiddenException('You are not the assigned driver for this booking');
    }
  }

  /** Driver marks that they're arriving at the pickup — notifies the customer. */
  async driverArrived(driverId: string, id: string) {
    const booking = await this.bookingModel.findById(id);
    if (!booking) throw new NotFoundException('Booking not found');
    await this.assertSelectedDriver(booking, driverId);
    if (booking.status !== CustomerBookingStatus.CONFIRMED) {
      throw new BadRequestException('You can only mark arriving on a confirmed booking');
    }
    await this.assertTripWindowOpen(booking);
    booking.driverArrivedAt = new Date();
    await booking.save();
    this.notifications.notifyUser(booking.customerId, '🚗 Your Driver is Arriving',
      `Your driver is arriving for trip ${booking.bookingId}. Please be ready at the pickup point.`,
      { type: 'customer_driver_arriving', bookingId: booking.bookingId }).catch(() => {});
    return { message: 'Customer notified', data: booking };
  }

  private static readonly TRIP_OTP_TTL_MS = 15 * 60 * 1000; // 15 minutes

  /**
   * Driver taps Start/Complete → we mint a 6-digit OTP and show it to the
   * CUSTOMER (in-app + push). The driver never sees it; the customer reads it
   * out and the driver enters it via verifyTripOtp. This proves they're together.
   */
  async requestTripOtp(driverId: string, id: string, action: 'start' | 'end') {
    if (action !== 'start' && action !== 'end') throw new BadRequestException('Invalid action');
    const booking = await this.bookingModel.findById(id);
    if (!booking) throw new NotFoundException('Booking not found');
    await this.assertSelectedDriver(booking, driverId);
    if (action === 'start' && booking.status !== CustomerBookingStatus.CONFIRMED) {
      throw new BadRequestException(
        booking.status === CustomerBookingStatus.ONGOING ? 'Trip already started' : 'Trip can start only after confirmation',
      );
    }
    // Only the START is time-gated; a running trip must always be completable.
    if (action === 'start') await this.assertTripWindowOpen(booking);
    if (action === 'end' && booking.status !== CustomerBookingStatus.ONGOING) {
      throw new BadRequestException('Start the trip first');
    }

    const otp = `${Math.floor(100000 + Math.random() * 900000)}`;
    await this.bookingModel.findByIdAndUpdate(id, {
      tripOtp: otp,
      tripOtpAction: action,
      tripOtpExpiresAt: new Date(Date.now() + CustomerBookingsService.TRIP_OTP_TTL_MS),
    });

    const verb = action === 'start' ? 'start' : 'end';
    this.notifications.notifyUser(booking.customerId,
      `🔐 Trip ${action === 'start' ? 'Start' : 'End'} OTP: ${otp}`,
      `Share OTP ${otp} with your driver to ${verb} trip ${booking.bookingId}. Do not share it with anyone else.`,
      { type: 'customer_trip_otp', bookingId: booking.bookingId, action, otp }).catch(() => {});

    // A website booking needs no sign-up, so that customer usually has no
    // app: the push above reaches no device and the in-app OTP card is on a
    // screen they cannot open. WhatsApp is the one channel they are likely
    // to already have, and it costs nothing per message.
    //
    // App bookings are left alone on purpose — they already get a rotating
    // code in the app, which is better than anything we could send.
    if (booking.source === 'web') {
      const to = (booking.contactMobile || '').trim() || (await this.userModel
        .findById(booking.customerId).select('mobile').lean() as any)?.mobile || '';
      if (to) {
        this.whatsapp.sendTripOtp(to, otp, action, booking.bookingId).catch(() => {});
      } else {
        this.logger.warn(`No number to send the trip code to for ${booking.bookingId}`);
      }
    }

    return { message: 'OTP sent to the customer', data: { action } };
  }

  /**
   * WhatsApp the finished trip's invoice to a website customer.
   *
   * Never throws and never blocks the trip: a bill that failed to send is a
   * message in the log, not a driver stuck on a completed trip he cannot
   * close. The customer can still get the PDF from support.
   */
  private async sendInvoiceOnWhatsapp(booking: any): Promise<void> {
    try {
      const to = (booking.contactMobile || '').trim() || (await this.userModel
        .findById(booking.customerId).select('mobile').lean() as any)?.mobile || '';
      if (!to) {
        this.logger.warn(`No number to send the invoice to for ${booking.bookingId}`);
        return;
      }
      const base = (process.env.SERVER_BASE_URL || '').replace(/\/+$/, '');
      if (!base) {
        this.logger.warn('SERVER_BASE_URL is not set — cannot build an invoice link');
        return;
      }
      const prefix = (process.env.API_PREFIX || 'api/v1').replace(/^\/+|\/+$/g, '');
      // A week, not the usual fifteen minutes: this link lives in a chat.
      const token = this.makeInvoiceToken(String(booking._id), true, 7 * 24 * 60 * 60 * 1000);
      const url = `${base}/${prefix}/customer-bookings/invoice-file/${token}`;
      await this.whatsapp.sendInvoice(to, booking.bookingId, url, Math.round(booking.finalFare || 0));
    } catch (e: any) {
      this.logger.warn(`Invoice WhatsApp failed for ${booking.bookingId}: ${e?.message ?? e}`);
    }
  }

  /** Driver enters the OTP the customer read out. Starts / completes the trip. */
  async verifyTripOtp(
    driverId: string,
    id: string,
    action: 'start' | 'end',
    otp: string,
    photos?: { carPhoto?: string; driverPhoto?: string },
  ) {
    const booking = await this.bookingModel
      .findById(id)
      .select('+tripOtp +tripOtpAction +tripOtpExpiresAt');
    if (!booking) throw new NotFoundException('Booking not found');
    await this.assertSelectedDriver(booking, driverId);
    // Status precondition — a cancelled/expired/completed booking can never be
    // revived by an old OTP.
    const required = action === 'start' ? CustomerBookingStatus.CONFIRMED : CustomerBookingStatus.ONGOING;
    if (booking.status !== required) {
      throw new BadRequestException(
        action === 'start' ? 'This booking is not ready to start' : 'Start the trip first',
      );
    }
    if (!booking.tripOtp || booking.tripOtpAction !== action) {
      throw new BadRequestException('No OTP requested. Tap the button again.');
    }
    if (!booking.tripOtpExpiresAt || booking.tripOtpExpiresAt.getTime() < Date.now()) {
      throw new BadRequestException('OTP expired. Request a new one.');
    }
    if (booking.tripOtp !== `${otp}`.trim()) {
      throw new BadRequestException('Incorrect OTP');
    }

    booking.tripOtp = undefined as any;
    booking.tripOtpAction = undefined as any;
    booking.tripOtpExpiresAt = undefined as any;
    // Set when the trip finishes; acted on after the save so the invoice is
    // built from a booking that is actually written as completed.
    let sendInvoiceAfterSave = false;
    if (action === 'start') {
      booking.status = CustomerBookingStatus.ONGOING;
      booking.startedAt = new Date();
      // Save the start-trip verification photos the driver captured.
      if (photos?.carPhoto) booking.startCarPhoto = photos.carPhoto;
      if (photos?.driverPhoto) booking.startDriverPhoto = photos.driverPhoto;
    } else {
      booking.status = CustomerBookingStatus.COMPLETED;
      booking.completedAt = new Date();
      sendInvoiceAfterSave = booking.source === 'web';
      // Finalise the fare: base + any extra-km (round trip) + any extra-hours (Local).
      const baseFare = booking.finalFare || booking.estimatedFare || 0;
      // Remember the agreed base so re-submitting trip-end charges later recomputes
      // finalFare deterministically (base + extras + toll + parking + other).
      booking.tripFare = Math.round(baseFare);
      let finalFare = baseFare;
      // Round-trip / rental extra-km billing: GPS-measured km beyond the included allowance.
      if ((booking.includedKm || 0) > 0 && (booking.extraKmPrice || 0) > 0) {
        const extraKm = Math.max(0, Math.round((booking.trackedKm || 0) - booking.includedKm));
        booking.extraKm = extraKm;
        booking.extraCharge = Math.round(extraKm * booking.extraKmPrice);
        finalFare += booking.extraCharge;
      }
      // Local hourly-package extra-hours billing: wall-clock hours beyond the package,
      // measured start→complete and rounded UP to the next hour.
      if ((booking.packageHours || 0) > 0 && (booking.extraHourPrice || 0) > 0 && booking.startedAt) {
        const usedMs = booking.completedAt.getTime() - new Date(booking.startedAt).getTime();
        const usedHours = Math.max(0, Math.ceil(usedMs / 3600000));
        const extraHours = Math.max(0, usedHours - booking.packageHours);
        booking.extraHours = extraHours;
        booking.extraHourCharge = Math.round(extraHours * booking.extraHourPrice);
        finalFare += booking.extraHourCharge;
      }
      // Driver-entered trip-end charges (toll/parking/other). Normally 0 here and
      // added afterwards on the bill screen, but fold in anything already set.
      finalFare += (booking.tollCharge || 0) + (booking.parkingCharge || 0) + (booking.otherCharge || 0);
      booking.finalFare = Math.round(finalFare);
      // Release the customer's advance (paid to the platform) into the driver's
      // wallet now that the trip is complete. Guarded so it runs only once.
      if (booking.advanceStatus === 'paid' && (booking.advanceAmount || 0) > 0 && booking.selectedDriverId && !booking.advanceReleasedAt) {
        booking.advanceReleasedAt = new Date();
        await this.refundToWallet(booking.selectedDriverId, booking.advanceAmount, booking._id,
          `Advance released for completed booking ${booking.bookingId}`);
        this.notifications.notifyUser(booking.selectedDriverId, '💰 Advance credited',
          `₹${booking.advanceAmount} advance for booking ${booking.bookingId} has been added to your wallet.`,
          { type: 'customer_booking_advance', bookingId: booking.bookingId }).catch(() => {});
      }
    }
    await booking.save();

    if (action === 'start') {
      this.notifications.notifyUser(booking.customerId, '🚕 Your Trip Has Started',
        `Your driver has started trip ${booking.bookingId}.`,
        { type: 'customer_trip_started', bookingId: booking.bookingId }).catch(() => {});
    } else {
      this.notifications.notifyUser(booking.customerId, '✅ Trip Completed',
        `Trip ${booking.bookingId} is complete. Please rate your driver.`,
        { type: 'customer_trip_completed', bookingId: booking.bookingId }).catch(() => {});

      // Website customers have no app to tap "Download Invoice" in, so the
      // bill goes to the chat the trip codes already went to. The link is
      // signed and given a week, because Meta fetches it on its own schedule
      // and the customer may open the chat long after.
      if (sendInvoiceAfterSave) {
        void this.sendInvoiceOnWhatsapp(booking);
      }
    }
    return { message: action === 'start' ? 'Trip started' : 'Trip completed', data: booking };
  }

  /**
   * The selected driver reports the running GPS-measured distance (km) during an
   * ongoing trip. We keep the max so retries / out-of-order pings never lower it.
   */
  async trackTrip(driverId: string, id: string, km: number) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Booking not found');
    const value = Number(km);
    if (!isFinite(value) || value < 0) throw new BadRequestException('Invalid distance');
    const booking = await this.bookingModel
      .findOne({ _id: id, status: CustomerBookingStatus.ONGOING })
      .select('trackedKm includedKm selectedDriverId assignedDriverPhone driverSnapshot');
    if (!booking || !(await this.canOperateBooking(booking, driverId))) {
      throw new BadRequestException('Trip is not active');
    }
    if (value > (booking.trackedKm || 0)) {
      booking.trackedKm = Math.round(value * 10) / 10;
      await booking.save();
    }
    return { message: 'ok', data: { trackedKm: booking.trackedKm, includedKm: booking.includedKm } };
  }

  /**
   * Driver records the trip-end extra charges (toll / parking / other approved)
   * on the final-bill screen after the drop OTP. Each is added to the balance the
   * customer pays in cash. No tax line. Recomputes finalFare deterministically
   * from the agreed base + GPS extras, so re-submitting corrects rather than
   * stacks. Only the selected driver, only on a completed trip.
   */
  /**
   * Which fare this booking was made on.
   *
   * New bookings store it. Older ones only ever recorded it as wording the app
   * put into `notes` ("Best Price — toll/tax/parking paid directly by rider" /
   * "All Inclusive: …"), so those are read back here rather than being treated
   * as Best Price by default — guessing wrong would let a driver charge a toll
   * that the rider has already paid inside the fare.
   */
  static resolveFareMode(booking: any): 'best_price' | 'all_inclusive' | 'local' {
    const stored = booking?.fareMode;
    if (stored === 'best_price' || stored === 'all_inclusive' || stored === 'local') return stored;
    if ((booking?.subType || '') === 'Local') return 'local';
    const notes = `${booking?.notes || ''}`;
    if (/best\s*price/i.test(notes)) return 'best_price';
    if (/all\s*inclusive|toll\s*included/i.test(notes)) return 'all_inclusive';
    // Nothing to go on. All Inclusive is the app's own default fare, and it is
    // the safe guess: it blocks a second toll rather than inviting one.
    return 'all_inclusive';
  }

  /** True when the toll is already inside the fare the rider agreed to. */
  static tollAlreadyInFare(booking: any): boolean {
    return CustomerBookingsService.resolveFareMode(booking) !== 'best_price';
  }

  async updateTripCharges(
    driverId: string,
    id: string,
    charges: { toll?: number; parking?: number; other?: number },
  ) {
    const booking = await this.bookingModel.findById(id);
    if (!booking) throw new NotFoundException('Booking not found');
    await this.assertSelectedDriver(booking, driverId);
    if (booking.status !== CustomerBookingStatus.COMPLETED) {
      throw new BadRequestException('Add charges after the trip is completed');
    }
    // Charges can be entered only ONCE — reject any later edit.
    if (booking.tripChargesSavedAt) {
      throw new BadRequestException('Charges were already saved for this trip and cannot be changed.');
    }
    const clean = (v: any) => Math.max(0, Math.round(Number(v) || 0));
    // On an All Inclusive (or Local) fare the toll is already paid inside the
    // fare, so accepting one here would bill the rider for it twice. The app
    // hides the field, but the rule has to hold on the server too.
    if (clean(charges.toll) > 0 && CustomerBookingsService.tollAlreadyInFare(booking)) {
      throw new BadRequestException(
        'Toll is already included in this fare, so it cannot be added again. You can still add parking and other charges.',
      );
    }
    booking.tollCharge = CustomerBookingsService.tollAlreadyInFare(booking) ? 0 : clean(charges.toll);
    booking.parkingCharge = clean(charges.parking);
    booking.otherCharge = clean(charges.other);
    booking.tripChargesSavedAt = new Date();
    // Agreed base: tripFare captured at completion, with a fallback for bookings
    // completed before this field existed.
    const base = (booking.tripFare || 0) > 0
      ? booking.tripFare
      : Math.max(0, Math.round((booking.finalFare || 0) - (booking.extraCharge || 0) - (booking.extraHourCharge || 0)));
    // Persist the base once so re-submitting charges stays idempotent (never stacks).
    if (!((booking.tripFare || 0) > 0)) booking.tripFare = base;
    booking.finalFare = Math.round(
      base + (booking.extraCharge || 0) + (booking.extraHourCharge || 0) +
      booking.tollCharge + booking.parkingCharge + booking.otherCharge,
    );
    await booking.save();
    return { message: 'Charges updated', data: booking };
  }

  async cancelByDriver(driverId: string, id: string, reason?: string) {
    const booking = await this.bookingModel.findById(id);
    if (!booking) throw new NotFoundException('Booking not found');
    await this.assertSelectedDriver(booking, driverId);
    if ([CustomerBookingStatus.COMPLETED, CustomerBookingStatus.CANCELLED].includes(booking.status)) {
      throw new BadRequestException('Booking already closed');
    }
    // The driver keeps no commitment on a cancel of their own — that stays
    // settled as the cost of dropping a confirmed trip. The CUSTOMER, though,
    // did nothing wrong, so any advance they prepaid goes straight back.
    booking.status = CustomerBookingStatus.CANCELLED;
    booking.cancelledAt = new Date();
    booking.cancelledBy = 'driver';
    booking.cancelReason = reason || '';
    await booking.save();
    await this.refundAdvanceToCustomer(booking._id, 'your driver cancelled');
    this.notifications.notifyUser(booking.customerId, 'Booking Cancelled',
      `Your driver cancelled booking ${booking.bookingId}. Please book again.`,
      { type: 'customer_booking_cancelled', bookingId: booking.bookingId }).catch(() => {});
    return { message: 'Booking cancelled', data: booking };
  }
}
