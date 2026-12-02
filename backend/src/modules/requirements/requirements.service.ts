import { Injectable, Logger, NotFoundException, ForbiddenException, BadRequestException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Cron } from '@nestjs/schedule';
import { Model, Types } from 'mongoose';
import { Requirement, RequirementDocument } from '../../database/schemas/requirement.schema';
import { User, UserDocument } from '../../database/schemas/user.schema';
import { WalletTransaction, WalletTransactionDocument } from '../../database/schemas/wallet-transaction.schema';
import { NotificationsService } from '../notifications/notifications.service';
import { SettingsService } from '../settings/settings.service';
import { CreateRequirementDto } from './dto/create-requirement.dto';
import { UpdateRequirementDto } from './dto/update-requirement.dto';
import { FilterRequirementsDto } from './dto/filter-requirements.dto';
import { BookingStatus } from '../../common/enums/vehicle-type.enum';
import { MembershipType, VerificationStatus } from '../../common/enums/user-role.enum';
import { ChatService } from '../chat/chat.service';
import {
  generateBookingId,
  generateRequirementId,
} from '../../common/utils/booking-id.util';
import {
  getPaginationParams,
  buildPaginatedResult,
} from '../../common/utils/pagination.util';

@Injectable()
export class RequirementsService implements OnModuleInit {
  private readonly logger = new Logger(RequirementsService.name);

  constructor(
    @InjectModel(Requirement.name) private requirementModel: Model<RequirementDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(WalletTransaction.name) private txModel: Model<WalletTransactionDocument>,
    private notificationsService: NotificationsService,
    private settingsService: SettingsService,
    private chatService: ChatService,
  ) {}

  /**
   * One-off backfill for `bumpedAt`, the field the feed now sorts on.
   *
   * Rows written before it existed have no value, and Mongo sorts a missing
   * field LAST in a descending sort — so without this every pre-existing
   * booking would drop to the bottom of the board on the first deploy. Seeding
   * it from `createdAt` keeps the order exactly as it was.
   *
   * Idempotent and cheap: after the first run the filter matches nothing.
   */
  async onModuleInit() {
    try {
      const res = await this.requirementModel.updateMany(
        { bumpedAt: { $exists: false } },
        [{ $set: { bumpedAt: '$createdAt' } }] as any,
      );
      if (res.modifiedCount) {
        this.logger.log(`bumpedAt backfilled on ${res.modifiedCount} requirements`);
      }
    } catch (e: any) {
      this.logger.warn(`bumpedAt backfill skipped: ${e?.message ?? e}`);
    }
  }

  /**
   * Every minute, mark WhatsApp bookings as "Booked" once they're older than the
   * admin-configured window (Settings → WhatsApp auto-book minutes). 0 disables
   * it. Only WhatsApp-source, still-active bookings are touched — app posts are
   * never auto-booked.
   */
  @Cron('* * * * *')
  async autoBookWhatsappBookings(): Promise<void> {
    try {
      const settings = await this.settingsService.getSettings();
      const mins = settings?.whatsappAutoBookMinutes ?? 0;
      if (!mins || mins <= 0) return; // feature disabled

      const cutoff = new Date(Date.now() - mins * 60 * 1000);
      // "Booked" in the app/admin is the ACCEPTED status (same as the owner's
      // manual "mark booked"); only active WhatsApp posts are auto-booked.
      const res = await this.requirementModel.updateMany(
        {
          source: 'whatsapp',
          status: BookingStatus.ACTIVE,
          isDeleted: { $ne: true },
          createdAt: { $lte: cutoff },
        },
        { $set: { status: BookingStatus.ACCEPTED } },
      );
      if (res.modifiedCount) {
        this.logger.log(`Auto-booked ${res.modifiedCount} WhatsApp booking(s) older than ${mins}m`);
      }
    } catch (e: any) {
      this.logger.warn(`autoBookWhatsappBookings failed: ${e?.message ?? e}`);
    }
  }

  /**
   * Only a member whose KYC documents an admin has approved may post a booking.
   *
   * Throws with a `code` the app keys off to send the member to the KYC screen,
   * and a message that says what to do next for each state — "pending" is a wait,
   * "rejected" needs a re-upload, "none" has not started.
   */
  private async assertVerifiedPoster(userId: string) {
    const user: any = await this.userModel.findById(userId).select('verificationStatus').lean();
    const status = user?.verificationStatus || VerificationStatus.NONE;
    if (status === VerificationStatus.VERIFIED) return;

    const message =
      status === VerificationStatus.PENDING
        ? 'Your documents are with our team for review. You can post a booking as soon as they are approved.'
        : status === VerificationStatus.REJECTED
          ? 'Your documents were not approved. Please upload them again to post a booking.'
          : 'Please submit your documents for verification to post a booking.';
    // The code rides in `errors` because that is the only extra field the global
    // HttpExceptionFilter forwards — anything else on the body is stripped.
    throw new ForbiddenException({
      message,
      errors: { code: 'VERIFICATION_REQUIRED', verificationStatus: status },
    });
  }

  /**
   * [opts.enforceVerification] defaults to TRUE so a new caller is gated unless it
   * deliberately opts out. The two that do are the admin posting on a member's
   * behalf (the admin has already seen who they are) and the WhatsApp webhook,
   * where silently dropping a customer's booking would be worse than posting it.
   */
  async create(
    userId: string,
    dto: CreateRequirementDto,
    opts: { enforceVerification?: boolean } = {},
  ) {
    if (opts.enforceVerification !== false) await this.assertVerifiedPoster(userId);

    // ── Duplicate-post guard ────────────────────────────────────────────────
    // Protects against double-tap on the Post button, an auth-refresh/network
    // retry re-sending the same POST, a franchise operator double-submitting,
    // and a redelivered WhatsApp webhook — none of which should create a copy.
    const existing = await this.findRecentDuplicate(userId, dto as any);
    if (existing) {
      return { message: 'Booking posted successfully', data: existing };
    }

    const bookingId = generateBookingId();
    const requirementId = generateRequirementId();

    const expiresAt = new Date(dto.travelDate);
    expiresAt.setDate(expiresAt.getDate() + 1);

    let requirement;
    try {
      requirement = await this.requirementModel.create({
        ...dto,
        bookingId,
        requirementId,
        postedBy: new Types.ObjectId(userId),
        status: BookingStatus.ACTIVE,
        expiresAt,
      });
    } catch (e: any) {
      // Two identical requests racing can both pass the check above; the unique
      // whatsappMessageId index then rejects the loser — return the winner.
      if (e?.code === 11000) {
        const dup = await this.findRecentDuplicate(userId, dto as any);
        if (dup) return { message: 'Booking posted successfully', data: dup };
      }
      throw e;
    }

    await this.userModel.findByIdAndUpdate(userId, { $inc: { requirementsPosted: 1 } });

    // Notify the poster (self-confirmation)
    this.notificationsService.notifyRequirementPosted(requirement).catch(() => {});
    // Notify matching city users
    this.notificationsService.notifyNewRequirement(requirement).catch(() => {});

    return {
      message: 'Booking posted successfully',
      data: requirement,
    };
  }

  /**
   * Records that a user has seen these bookings in their feed. Counts each
   * (user, booking) pair once — a viewer re-scrolling never inflates the number,
   * and the poster's own views are ignored. `viewCount` mirrors viewedBy.length.
   */
  async markViewed(userId: string, ids: string[]): Promise<{ updated: number }> {
    const uid = new Types.ObjectId(userId);
    const valid = (ids || [])
      .filter((id) => Types.ObjectId.isValid(id))
      .slice(0, 500)
      .map((id) => new Types.ObjectId(id));
    if (valid.length === 0) return { updated: 0 };

    const res = await this.requirementModel.updateMany(
      { _id: { $in: valid }, postedBy: { $ne: uid }, viewedBy: { $ne: uid } },
      { $addToSet: { viewedBy: uid }, $inc: { viewCount: 1 } },
    );
    return { updated: res.modifiedCount ?? 0 };
  }

  /** Window (ms) inside which an identical re-post is treated as a duplicate. */
  private static readonly DUP_WINDOW_MS = 90_000;

  /**
   * The same window for WhatsApp forwards, which are not double-taps and arrive
   * far apart — the same booking has been seen re-posted eight seconds and five
   * hours later. Eight hours covers a working day's forwarding without merging
   * a genuine fresh request for the same route the next morning.
   */
  private static readonly WA_DUP_WINDOW_MS = 8 * 60 * 60 * 1000;

  /** How long the SAME agent re-sending the same text counts as a mis-send. */
  private static readonly WA_RESEND_WINDOW_MS = 2 * 60 * 1000;

  /**
   * Finds an already-created booking that this new one would duplicate.
   * WhatsApp messages are de-duplicated SOLELY by their message id (wamid) —
   * idempotent across Meta redeliveries. App posts additionally match on poster
   * + route + date + vehicle within DUP_WINDOW_MS to absorb double-taps/retries.
   */
  private async findRecentDuplicate(userId: string, dto: any) {
    // Exact idempotency for WhatsApp — same inbound message can never duplicate.
    if (dto?.whatsappMessageId) {
      const byMsg = await this.requirementModel.findOne({ whatsappMessageId: dto.whatsappMessageId });
      if (byMsg) return byMsg;
    }
    // WhatsApp forwards. The same customer's booking reaches us from several
    // agents in the same group, each forward carrying its own wamid, so the
    // idempotency above never catches it: 47 duplicate posts in 30 days, one
    // ride posted three times. Two drivers then call the same customer.
    //
    // Content-matching WhatsApp posts was tried before and reverted, because an
    // agent forwarding several DIFFERENT customers back-to-back on the same
    // route and date was collapsed into one — the "sometimes not posting" bug.
    // The thing that tells those two cases apart is the customer's own number:
    // when it is present and identical it is the same booking, and when it is
    // missing we must not guess. So this matches only on a real number, and is
    // deliberately NOT scoped to the poster — a forward comes from someone else,
    // which is the whole point.
    // Measured over 30 days: of 44 rides posted more than once, 8 came from a
    // DIFFERENT agent (a forward — certainly the same booking) and 36 from the
    // same agent, at gaps from 8 seconds to 43 hours. Merging that second group
    // wholesale would eventually drop a customer who genuinely wants two cars,
    // which is far worse than two drivers ringing one customer. So the two are
    // treated differently, and anything outside both stays a separate post.
    if ((dto?.source ?? 'app') === 'whatsapp') {
      if (!dto?.contactMobile || !dto?.travelDate) return null;
      const same = {
        source: 'whatsapp',
        contactMobile: dto.contactMobile,
        pickupCity: dto.pickupCity,
        dropCity: dto.dropCity,
        travelDate: new Date(dto.travelDate),
        status: BookingStatus.ACTIVE,
      };
      const uid = new Types.ObjectId(userId);

      // Another agent forwarding the same customer's message. Nobody forwards
      // a booking to ask for a second car, so a whole working day is safe.
      const forwarded = await this.requirementModel
        .findOne({
          ...same,
          postedBy: { $ne: uid },
          createdAt: { $gte: new Date(Date.now() - RequirementsService.WA_DUP_WINDOW_MS) },
        })
        .sort({ createdAt: -1 });
      if (forwarded) return forwarded;

      // The same agent sending it twice in a couple of minutes is a mis-send:
      // a real second car is asked for in one message, not by re-sending the
      // first one verbatim. Past that the two are left as separate bookings.
      return this.requirementModel
        .findOne({
          ...same,
          postedBy: uid,
          createdAt: { $gte: new Date(Date.now() - RequirementsService.WA_RESEND_WINDOW_MS) },
        })
        .sort({ createdAt: -1 });
    }

    const filter: any = {
      postedBy: new Types.ObjectId(userId),
      source: dto?.source ?? 'app',
      createdAt: { $gte: new Date(Date.now() - RequirementsService.DUP_WINDOW_MS) },
    };
    if (dto?.pickupCity != null) filter.pickupCity = dto.pickupCity;
    if (dto?.dropCity != null) filter.dropCity = dto.dropCity;
    if (dto?.vehicleType != null) filter.vehicleType = dto.vehicleType;
    if (dto?.travelDate != null) filter.travelDate = new Date(dto.travelDate);
    // Two different WhatsApp customers can share a route/date — keep them apart.
    if (dto?.contactMobile) filter.contactMobile = dto.contactMobile;
    // The privacy switches are part of what makes a post "the same" post.
    //
    // Without them, a member who posted a booking with "hide my profile" on and
    // then posted the same route again with it OFF was handed the FIRST booking
    // back, still hidden, under a "Booking posted successfully" message — which
    // reads exactly like the setting refusing to turn off. A real double-tap
    // sends identical switches, so it is still collapsed.
    filter.secureBooking = dto?.secureBooking === true;
    filter.hideProfile = dto?.hideProfile === true;

    return this.requirementModel.findOne(filter).sort({ createdAt: -1 });
  }

  /**
   * True when the user currently has a paid membership that unlocks contacting
   * posters. Respects expiry: once membershipExpiresAt is in the past the plan is
   * treated as gone (free tier), even before the scheduled downgrade sweep runs.
   */
  private isPaidMember(user: any): boolean {
    if (!user) return false;
    if (user.membershipExpiresAt && new Date(user.membershipExpiresAt) < new Date()) {
      return false;
    }
    return (
      [MembershipType.PREMIUM, MembershipType.GOLDEN, MembershipType.ACTIVE, MembershipType.VERIFIED]
        .includes(user.membershipType) ||
      user.isPremium === true
    );
  }

  async findAll(userId: string, query: FilterRequirementsDto) {
    const { page, limit, skip, sort } = getPaginationParams(query);

    const user = await this.userModel.findById(userId);
    const filter: any = {
      isDeleted: false,
      // Every status except deleted: a booking that was assigned, finished or
      // expired still belongs in the feed (stamped) until the 7-day travelDate
      // window below drops it. COMPLETED and EXPIRED were missing, so a booking
      // disappeared the moment its trip ended rather than ageing out with the
      // rest — the same complaint as the customer feed's 24-hour cut-off.
      status: {
        $in: [
          BookingStatus.ACTIVE,
          BookingStatus.ON_HOLD,
          BookingStatus.ACCEPTED,
          BookingStatus.COMPLETED,
          BookingStatus.CANCELLED,
          BookingStatus.EXPIRED,
        ],
      },
    };

    // No "my cities" narrowing any more. The feed used to be silently limited
    // to the cities on the user's profile, but the screen that let them pick
    // those cities is gone — so anyone who had set them was stuck seeing a
    // fraction of the board with no way to widen it. A city filter the user
    // applies by hand (query.pickupCity / dropCity) still works, just below.

    // Escape user input before building a regex (prevents ReDoS / regex injection).
    const rx = (s: string) => new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    if (query.pickupCity) filter.pickupCity = rx(query.pickupCity);
    if (query.dropCity) filter.dropCity = rx(query.dropCity);
    if (query.vehicleType) filter.vehicleType = query.vehicleType;
    if (query.tripType) filter.tripType = query.tripType;
    if (query.bookingId) filter.bookingId = query.bookingId;

    // Booking / WhatsApp tabs. 'app' shows everything that isn't a WhatsApp import
    // (legacy rows have no `source` field, so $ne keeps them in the Booking tab).
    if (query.source === 'whatsapp') filter.source = 'whatsapp';
    else if (query.source === 'app') filter.source = { $ne: 'whatsapp' };

    if (query.dateFrom || query.dateTo) {
      filter.travelDate = {};
      if (query.dateFrom) filter.travelDate.$gte = new Date(query.dateFrom);
      if (query.dateTo) filter.travelDate.$lte = new Date(query.dateTo);
    }

    // Expiry: a requirement stops showing in the feed 7 days after its travel date
    // (a trip that's already a week past is no longer useful). Enforcing this here —
    // not on the client — keeps pagination correct, so each page returns full pages
    // of still-valid requirements and "load more" always works.
    const expiryCutoff = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    filter.travelDate = filter.travelDate || {};
    const currentGte = filter.travelDate.$gte as Date | undefined;
    filter.travelDate.$gte = currentGte && currentGte > expiryCutoff ? currentGte : expiryCutoff;

    // Feed order: newest first by `bumpedAt`, so a booking the owner just
    // edited climbs back to the top instead of staying where it was posted.
    // An explicit ?sortBy from the caller still wins.
    const feedSort: Record<string, 1 | -1> = query.sortBy ? sort : { bumpedAt: -1 };

    const [requirements, total] = await Promise.all([
      this.requirementModel
        .find(filter)
        .populate('postedBy', 'fullName agencyName profileImage membershipType isVerified rating lastActive mobile')
        // Populate the assigned driver too, so a booked requirement shows the
        // "Assigned Driver" block on the main feed card (like My Requirements does).
        .populate('assignedDriver', RequirementsService.PARTY_SELECT)
        .sort(feedSort)
        .skip(skip)
        .limit(limit)
        .lean(),
      this.requirementModel.countDocuments(filter),
    ]);

    // Apply contact lock based on membership. Keep this in sync with findOne()
    // and the app card's `canContact` so the Phone/WhatsApp buttons always work
    // when they are shown.
    const isPremium = this.isPaidMember(user);

    const processedRequirements = requirements.map((req) => {
      const postedBy = req.postedBy as any;
      // The owner can always see their own number; premium tiers see everyone's.
      const isOwner = postedBy && postedBy._id?.toString() === userId;
      if (!isPremium && !isOwner) {
        // Mask on a COPY, never on the populated object — Mongoose shares one
        // object between every row that references the same user, so an
        // in-place edit reaches rows this gate does not apply to. See
        // applyHideProfile below for the full story.
        if (postedBy) {
          // Only the phone number is gated for non-premium users; the profile
          // picture and agency name are public display info shown on the card.
          req.postedBy = { ...postedBy, mobile: undefined };
        }
        // Same gate for the assigned driver's number — don't let the "Assigned
        // Driver" block hand a free contact to a non-premium viewer. This one
        // was leaking the other way: the gate turns on the POSTER's identity,
        // so clearing it here on a booking of someone else's also blanked the
        // driver's number on the viewer's OWN booking whenever the same driver
        // was on both.
        const driver = req.assignedDriver as any;
        if (driver) req.assignedDriver = { ...driver, mobile: undefined };
        // `contactMobile` is the END CUSTOMER's own number on WhatsApp-imported
        // bookings, and the card's Call / WhatsApp buttons prefer it over the
        // poster's. Masking the poster while shipping this straight through left
        // the gate wide open on exactly the rows that carry a customer's number
        // — 1,612 of them — and a scraper was polling `source=whatsapp` as a
        // separate call to collect precisely those. Same gate, same reason.
        // The app already greys the buttons out for non-premium viewers
        // (`canContact` in requirement_card_widget), so nothing visible changes.
        req.contactMobile = undefined;
      }
      this.applyHideProfile(req, userId, isOwner);
      return req;
    });

    return buildPaginatedResult(processedRequirements, total, page, limit);
  }

  /**
   * "Hide my profile" (secure bookings): mask the poster's name/agency/photo for
   * everyone except the owner and the assigned driver. The identity is revealed
   * to the driver only once the booking is assigned to them.
   *
   * The masked profile is written to a COPY, never to the populated object.
   * Mongoose hands every document that references the same user ONE shared
   * `postedBy` object (`populate`'s `clone` option is off by default), so
   * masking it in place leaked across rows: a member who posted one booking
   * with the profile hidden and a second one without saw BOTH show up as
   * "Hidden until assigned" whenever the two landed on the same feed page —
   * and the hidden one also un-hid the other for its assigned driver, because
   * that exemption is per booking. Copying is cheap here: it only happens for
   * a row that is actually being masked.
   */
  private applyHideProfile(req: any, viewerId: string, isOwner?: boolean) {
    if (!req?.hideProfile || !req?.secureBooking) return;
    const postedBy = req.postedBy as any;
    if (!postedBy) return;
    const owner = isOwner ?? postedBy._id?.toString() === viewerId;
    const assignedId = (req.assignedDriver as any)?._id?.toString() ?? req.assignedDriver?.toString();
    if (owner || assignedId === viewerId) return; // owner + assigned driver see the real profile
    req.postedBy = {
      ...postedBy,
      fullName: 'Hidden until assigned',
      agencyName: undefined,
      profileImage: undefined,
    };
  }

  async findOne(id: string, userId: string) {
    const requirement = await this.requirementModel
      .findById(id)
      .populate('postedBy', 'fullName agencyName profileImage membershipType isVerified rating lastActive mobile email city state')
      .lean();

    if (!requirement || requirement.isDeleted) {
      throw new NotFoundException('Requirement not found');
    }

    // Increment view count
    await this.requirementModel.findByIdAndUpdate(id, { $inc: { viewCount: 1 } });

    const user = await this.userModel.findById(userId);
    const isPremium = this.isPaidMember(user);

    // The owner and the driver actually running the trip must keep the customer's
    // number whatever they pay — they have to ring them. Everyone else is gated.
    const ownerId = (requirement.postedBy as any)?._id?.toString();
    const driverId = (requirement.assignedDriver as any)?._id?.toString()
      ?? (requirement as any).assignedDriver?.toString();
    const isParty = ownerId === userId || driverId === userId;

    if (!isPremium) {
      // Paid-contact gate: hide BOTH phone AND email from non-premium viewers.
      const postedBy = requirement.postedBy as any;
      if (postedBy) {
        postedBy.mobile = undefined;
        postedBy.email = undefined;
      }
      // Same gate for the end customer's own number on WhatsApp bookings — see
      // the note in findAll. Guarded by isParty so a free owner or the assigned
      // driver does not lose the number they need.
      if (!isParty) (requirement as any).contactMobile = undefined;
    } else {
      await this.requirementModel.findByIdAndUpdate(id, { $inc: { contactViewCount: 1 } });
    }

    this.applyHideProfile(requirement, userId);

    // Manually populate acceptedBy to avoid Mongoose lean() populate inconsistencies
    const acceptedByIds = (requirement as any).acceptedBy as Types.ObjectId[];
    if (acceptedByIds && acceptedByIds.length > 0) {
      const acceptors = await this.userModel
        .find({ _id: { $in: acceptedByIds } })
        .select('fullName agencyName profileImage membershipType mobile email city state')
        .lean();
      // Same gate for acceptor contacts — only premium viewers see phone/email.
      if (!isPremium) {
        for (const a of acceptors as any[]) {
          a.mobile = undefined;
          a.email = undefined;
        }
      }
      (requirement as any).acceptedBy = acceptors;
    } else {
      (requirement as any).acceptedBy = [];
    }

    return { message: 'Requirement found', data: requirement };
  }

  /**
   * Look up a requirement by its display code (requirementId or bookingId),
   * e.g. "ID-REQ95642459" or "REQ95642459". Used by the home-page ID search.
   */
  async lookupByCode(code: string, userId: string) {
    const raw = (code || '').trim().replace(/^ID-/i, '').trim();
    if (!raw) throw new NotFoundException('No booking found with this ID');
    const escaped = raw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const rx = new RegExp(`^${escaped}$`, 'i');
    const doc = await this.requirementModel
      .findOne({ isDeleted: { $ne: true }, $or: [{ requirementId: rx }, { bookingId: rx }] })
      .select('_id')
      .lean();
    if (!doc) throw new NotFoundException('No booking found with this ID');
    return this.findOne(String(doc._id), userId);
  }

  async update(id: string, userId: string, dto: UpdateRequirementDto) {
    const requirement = await this.requirementModel.findById(id);
    if (!requirement) throw new NotFoundException('Requirement not found');
    if (requirement.postedBy.toString() !== userId) {
      throw new ForbiddenException('Not authorized to update this requirement');
    }

    // An edit puts the booking back on top of the feed (see Requirement.bumpedAt):
    // a changed fare or time is new information, and leaving it buried where it
    // was first posted is why nobody noticed an edit had happened.
    const updated = await this.requirementModel
      .findByIdAndUpdate(id, { ...dto, bumpedAt: new Date() }, { new: true })
      .populate('postedBy', 'fullName agencyName profileImage membershipType isVerified rating lastActive mobile')
      .lean();
    return { message: 'Requirement updated', data: updated };
  }

  // Owner-only status change (used for hold/unhold/mark-booked from My Requirements).
  async setStatus(id: string, userId: string, status: string) {
    const allowed = [BookingStatus.ACTIVE, BookingStatus.ON_HOLD, BookingStatus.ACCEPTED];
    if (!allowed.includes(status as BookingStatus)) {
      throw new ForbiddenException('Invalid status');
    }
    const requirement = await this.requirementModel.findById(id);
    if (!requirement) throw new NotFoundException('Requirement not found');
    if (requirement.postedBy.toString() !== userId) {
      throw new ForbiddenException('Not authorized to update this requirement');
    }

    const updated = await this.requirementModel
      .findByIdAndUpdate(id, { status }, { new: true })
      .populate('postedBy', 'fullName agencyName profileImage membershipType isVerified rating lastActive mobile')
      .lean();
    return { message: 'Status updated', data: updated };
  }

  async remove(id: string, userId: string) {
    const requirement = await this.requirementModel.findById(id);
    if (!requirement) throw new NotFoundException('Requirement not found');
    if (requirement.postedBy.toString() !== userId) {
      throw new ForbiddenException('Not authorized to delete this requirement');
    }

    await this.requirementModel.findByIdAndUpdate(id, {
      isDeleted: true,
      deletedAt: new Date(),
      status: BookingStatus.CANCELLED,
    });

    return { message: 'Requirement deleted' };
  }

  async acceptRequirement(id: string, userId: string) {
    const requirement = await this.requirementModel.findById(id);
    if (!requirement) throw new NotFoundException('Requirement not found');

    if (requirement.postedBy.toString() === userId) {
      return { message: 'You cannot accept your own booking' };
    }

    const isAlreadyAccepted = requirement.acceptedBy.some(
      (uid) => uid.toString() === userId,
    );

    if (isAlreadyAccepted) {
      return { message: 'Already accepted this booking' };
    }

    await this.requirementModel.findByIdAndUpdate(id, {
      $addToSet: { acceptedBy: new Types.ObjectId(userId) },
      status: BookingStatus.ACCEPTED,
    });

    // Notify the poster — best effort. The accept is already committed above, so
    // a push failure (e.g. Firebase not configured) must not turn a successful
    // accept into a 500 for the driver. Every other notify here is guarded the
    // same way.
    const user = await this.userModel.findById(userId);
    this.notificationsService.notifyRequirementAccepted(requirement, user).catch(() => {});

    return { message: 'Booking accepted successfully' };
  }

  async getAcceptedByMe(userId: string) {
    const requirements = await this.requirementModel
      .find({
        acceptedBy: new Types.ObjectId(userId),
        postedBy: { $ne: new Types.ObjectId(userId) },
        isDeleted: false,
      })
      .populate('postedBy', 'fullName agencyName profileImage membershipType')
      .sort({ updatedAt: -1 })
      .lean();
    return { message: 'Accepted bookings', data: requirements };
  }

  async cancelRequirement(id: string, userId: string, reason: string) {
    const requirement = await this.requirementModel.findById(id);
    if (!requirement) throw new NotFoundException('Requirement not found');
    if (requirement.postedBy.toString() !== userId) {
      throw new ForbiddenException('Not authorized to cancel this requirement');
    }

    await this.requirementModel.findByIdAndUpdate(id, {
      status: BookingStatus.CANCELLED,
      cancellationReason: reason,
      cancelledAt: new Date(),
    });

    return { message: 'Requirement cancelled successfully' };
  }

  /** Fields exposed for an assigned driver / poster on a requirement card. */
  private static readonly PARTY_SELECT =
    'fullName agencyName mobile membershipType profileImage isVerified rating city state';

  /**
   * Hand this booking to a driver. Owner-only. Marks the requirement booked
   * (accepted) in the same step — assigning a driver *is* the booking.
   */
  async assignDriver(id: string, ownerId: string, driverId: string) {
    if (!Types.ObjectId.isValid(driverId)) throw new BadRequestException('Invalid driver');

    const requirement = await this.requirementModel.findById(id);
    if (!requirement) throw new NotFoundException('Requirement not found');
    if (requirement.postedBy.toString() !== ownerId) {
      throw new ForbiddenException('Not authorized to update this requirement');
    }
    if (requirement.status === BookingStatus.CANCELLED) {
      throw new BadRequestException('This requirement is cancelled');
    }
    if (driverId === ownerId) {
      throw new BadRequestException('You cannot assign a booking to yourself');
    }

    const driver: any = await this.userModel
      .findOne({ _id: new Types.ObjectId(driverId), isActive: true, isBlocked: { $ne: true } })
      .select('_id fcmTokens fullName agencyName mobile documents walletBalance')
      .lean();
    if (!driver) throw new NotFoundException('Driver not found');

    // The driver has to be able to cover this booking's commission before they
    // are given it - that is the amount they will owe the owner for the job, so
    // it moves with the booking rather than being a flat figure. The admin's
    // global minimum sits underneath as a floor (0 = no floor).
    const settings: any = await this.settingsService.getSettings();
    const floor = Math.max(0, Math.round(settings?.minWalletToAccept || 0));
    const commission = Math.max(0, Math.round(requirement.commission || 0));
    const required = Math.max(floor, commission);
    if (required > 0) {
      const balance = Math.round(driver.walletBalance || 0);
      if (balance < required) {
        const name = driver.agencyName || driver.fullName || 'This driver';
        // Say which rule is actually binding, otherwise "commission is 300, so
        // 500 is required" reads like a mistake.
        const why =
          commission >= floor
            ? `This booking's commission is ₹${commission}, so ₹${required} must be in the driver's wallet.`
            : `A minimum wallet balance of ₹${floor} is required (this booking's commission is ₹${commission}).`;
        // The shortfall rides in `errors` as well as in the sentence, because
        // the app's "Add Money" button needs the number, not the prose. Parsing
        // it back out of the message would break the first time the wording
        // changes. `errors` is the only extra field the global
        // HttpExceptionFilter forwards — see assertVerifiedPoster.
        throw new BadRequestException({
          message: `${why} ${name} has ₹${balance} - ask them to recharge ₹${required - balance} more.`,
          errors: {
            code: 'WALLET_TOPUP_REQUIRED',
            required,
            balance,
            shortfall: required - balance,
          },
        });
      }
    }

    const updated = await this.requirementModel
      .findByIdAndUpdate(
        id,
        {
          assignedDriver: driver._id,
          assignedAt: new Date(),
          status: BookingStatus.ACCEPTED, // assigning a driver books the requirement
        },
        { new: true },
      )
      .populate('postedBy', RequirementsService.PARTY_SELECT)
      .populate('assignedDriver', RequirementsService.PARTY_SELECT)
      .lean();

    this.notificationsService.notifyRequirementAssigned(updated).catch(() => {});

    // Auto-post the driver + vehicle details into the owner↔driver chat.
    const rc: any = driver.documents?.vehicleRc || {};
    const detailLines = [
      `Driver Name: ${driver.agencyName || driver.fullName || 'Driver'}`,
      `Contact Number: ${driver.mobile || '-'}`,
      `Vehicle Registration: ${rc.number || rc.documentNumber || '-'}`,
      `Vehicle Type: ${requirement.vehicleType || '-'}`,
    ];
    this.chatService
      .postDriverDetails(ownerId, driverId, id, detailLines.join('\n'))
      .catch((e) => this.logger.warn(`postDriverDetails failed: ${e?.message}`));

    return { message: 'Driver assigned', data: updated };
  }

  /**
   * Owner edits the commission amount — allowed only while the booking is still
   * open (ACTIVE / ON_HOLD, i.e. no driver assigned yet). Once a driver is
   * assigned/booked, the agreed commission is locked.
   */
  async updateCommission(id: string, ownerId: string, commission: number) {
    const value = Math.max(0, Math.round(Number(commission)));
    if (!isFinite(value)) throw new BadRequestException('Invalid commission amount');

    const requirement = await this.requirementModel.findById(id);
    if (!requirement) throw new NotFoundException('Requirement not found');
    if (requirement.postedBy.toString() !== ownerId) {
      throw new ForbiddenException('Only the booking owner can edit the commission');
    }
    if (requirement.status !== BookingStatus.ACTIVE && requirement.status !== BookingStatus.ON_HOLD) {
      throw new BadRequestException('Commission can be changed only while the booking is open (before a driver is assigned).');
    }

    const updated = await this.requirementModel
      .findByIdAndUpdate(id, { commission: value }, { new: true })
      .populate('postedBy', RequirementsService.PARTY_SELECT)
      .populate('assignedDriver', RequirementsService.PARTY_SELECT)
      .lean();
    return { message: 'Commission updated', data: updated };
  }

  /** Remove the assigned driver and put the requirement back in Running. */
  async unassignDriver(id: string, ownerId: string) {
    const requirement = await this.requirementModel.findById(id);
    if (!requirement) throw new NotFoundException('Requirement not found');
    if (requirement.postedBy.toString() !== ownerId) {
      throw new ForbiddenException('Not authorized to update this requirement');
    }

    const updated = await this.requirementModel
      .findByIdAndUpdate(
        id,
        { $unset: { assignedDriver: '', assignedAt: '' }, $set: { status: BookingStatus.ACTIVE } },
        { new: true },
      )
      .populate('postedBy', RequirementsService.PARTY_SELECT)
      .lean();

    return { message: 'Driver unassigned', data: updated };
  }

  // ── Trip start / end, gated by an OTP the owner reads out to the driver ──────

  private static readonly OTP_TTL_MS = 15 * 60 * 1000; // 15 minutes

  /**
   * Driver asks to start (or end) the trip. We mint an OTP and deliver it to the
   * OWNER — the driver never sees it. The owner reads it out, the driver enters
   * it below. That handshake is what proves the two are actually together.
   */
  async requestTripOtp(id: string, driverId: string, action: 'start' | 'end') {
    if (action !== 'start' && action !== 'end') {
      throw new BadRequestException('Invalid action');
    }

    const requirement = await this.requirementModel.findById(id);
    if (!requirement) throw new NotFoundException('Requirement not found');
    if (requirement.assignedDriver?.toString() !== driverId) {
      throw new ForbiddenException('This booking is not assigned to you');
    }

    if (action === 'start' && requirement.tripStatus !== 'pending') {
      throw new BadRequestException(
        requirement.tripStatus === 'started' ? 'Trip already started' : 'Trip already completed',
      );
    }
    if (action === 'end' && requirement.tripStatus !== 'started') {
      throw new BadRequestException('Start the trip first');
    }

    const otp = `${Math.floor(100000 + Math.random() * 900000)}`; // 6 digits
    await this.requirementModel.findByIdAndUpdate(id, {
      tripOtp: otp,
      tripOtpAction: action,
      tripOtpExpiresAt: new Date(Date.now() + RequirementsService.OTP_TTL_MS),
    });

    const driver = await this.userModel.findById(driverId).select('fullName agencyName mobile').lean();
    this.notificationsService
      .notifyTripOtp(requirement, driver, otp, action)
      .catch(() => {});

    return { message: `OTP sent to the requirement owner`, data: { action } };
  }

  /** Driver enters the OTP the owner gave them. */
  /**
   * Move this booking's commission from the driver to the poster.
   *
   * Returns a note when it could not be done, so the caller can tell the driver
   * rather than silently swallowing it. Never throws - a finished trip must be
   * recorded as finished either way.
   */
  private async settleCommission(requirementId: string | Types.ObjectId): Promise<string | null> {
    // Claim it: only the first caller gets the document back, so a repeated
    // "trip end" cannot charge twice.
    const claimed = await this.requirementModel.findOneAndUpdate(
      { _id: requirementId, commissionSettledAt: { $in: [null, undefined] } },
      { $set: { commissionSettledAt: new Date() } },
      { new: false },
    );
    if (!claimed) return null; // already settled, or no such booking

    const amount = Math.max(0, Math.round(claimed.commission || 0));
    const driverId = claimed.assignedDriver;
    const ownerId = claimed.postedBy;
    if (amount <= 0 || !driverId || !ownerId) {
      return null; // nothing to move
    }

    // Debit conditionally so two settlements can never overdraw the wallet.
    const debited = await this.userModel
      .findOneAndUpdate(
        { _id: driverId, walletBalance: { $gte: amount } },
        { $inc: { walletBalance: -amount } },
        { new: true },
      )
      .select('walletBalance fullName agencyName');

    if (!debited) {
      // Not enough left. Release the claim so it can be settled later.
      await this.requirementModel.findByIdAndUpdate(requirementId, { $unset: { commissionSettledAt: '' } });
      const driver: any = await this.userModel.findById(driverId).select('walletBalance').lean();
      const have = Math.round(driver?.walletBalance || 0);
      this.logger.warn(`Commission ₹${amount} not settled on ${claimed.bookingId || requirementId}: driver has ₹${have}`);
      return `Trip completed, but the ₹${amount} commission could not be taken - the driver's wallet has ₹${have}.`;
    }

    try {
      await this.userModel.findByIdAndUpdate(ownerId, { $inc: { walletBalance: amount } });
    } catch (e: any) {
      // Put it back. Money is never taken without a matching credit.
      await this.userModel.findByIdAndUpdate(driverId, { $inc: { walletBalance: amount } });
      await this.requirementModel.findByIdAndUpdate(requirementId, { $unset: { commissionSettledAt: '' } });
      this.logger.error(`Commission credit failed, debit rolled back: ${e?.message ?? e}`);
      return 'Trip completed, but the commission transfer failed and was reversed.';
    }

    const ref = claimed.bookingId || claimed.requirementId || '';
    await this.txModel.create([
      {
        userId: driverId,
        counterpartyId: ownerId,
        amount,
        type: 'debit',
        status: 'success',
        source: 'settle',
        requirementRef: claimed._id,
        note: `Commission for booking ${ref}`.trim(),
      },
      {
        userId: ownerId,
        counterpartyId: driverId,
        amount,
        type: 'credit',
        status: 'success',
        source: 'settle',
        requirementRef: claimed._id,
        note: `Commission from booking ${ref}`.trim(),
      },
    ]);

    const driverName = (debited as any)?.agencyName || (debited as any)?.fullName || 'the driver';
    this.notificationsService
      .notifyUser(ownerId.toString(), 'Commission received',
        `₹${amount} commission for booking ${ref} has been credited to your wallet.`)
      .catch(() => {});
    this.notificationsService
      .notifyUser(driverId.toString(), 'Commission paid',
        `₹${amount} commission for booking ${ref} was deducted from your wallet.`)
      .catch(() => {});
    this.logger.log(`Commission ₹${amount} settled on ${ref}: ${driverName} -> owner`);
    return null;
  }

  async verifyTripOtp(id: string, driverId: string, action: 'start' | 'end', otp: string) {
    // tripOtp* are select:false on the schema — opt in for the comparison.
    const requirement = await this.requirementModel
      .findById(id)
      .select('+tripOtp +tripOtpAction +tripOtpExpiresAt');
    if (!requirement) throw new NotFoundException('Requirement not found');
    if (requirement.assignedDriver?.toString() !== driverId) {
      throw new ForbiddenException('This booking is not assigned to you');
    }

    if (!requirement.tripOtp || requirement.tripOtpAction !== action) {
      throw new BadRequestException('No OTP requested. Tap Start again.');
    }
    if (!requirement.tripOtpExpiresAt || requirement.tripOtpExpiresAt.getTime() < Date.now()) {
      throw new BadRequestException('OTP expired. Request a new one.');
    }
    if (requirement.tripOtp !== `${otp}`.trim()) {
      throw new BadRequestException('Incorrect OTP');
    }

    const update: any = {
      $unset: { tripOtp: '', tripOtpAction: '', tripOtpExpiresAt: '' },
      $set:
        action === 'start'
          ? { tripStatus: 'started', tripStartedAt: new Date() }
          : {
              tripStatus: 'completed',
              tripCompletedAt: new Date(),
              status: BookingStatus.COMPLETED,
            },
    };

    const updated = await this.requirementModel
      .findByIdAndUpdate(id, update, { new: true })
      .populate('postedBy', RequirementsService.PARTY_SELECT)
      .populate('assignedDriver', RequirementsService.PARTY_SELECT)
      .lean();

    this.notificationsService.notifyTripStatus(updated, action).catch(() => {});

    // The trip is recorded first, then the money moves - so a settlement problem
    // can never cost the driver a completed trip.
    const warning = action === 'end' ? await this.settleCommission(id) : null;

    return {
      message: warning ?? (action === 'start' ? 'Trip started' : 'Trip completed'),
      data: updated,
    };
  }

  /** Requirements other users have assigned to me. */
  async getAssignedToMe(userId: string) {
    const requirements = await this.requirementModel
      .find({ assignedDriver: new Types.ObjectId(userId), isDeleted: false })
      .sort({ assignedAt: -1 })
      .populate('postedBy', RequirementsService.PARTY_SELECT)
      .populate('assignedDriver', RequirementsService.PARTY_SELECT)
      .lean();

    return { message: 'Assigned bookings', data: requirements };
  }

  async getMyRequirements(userId: string, status?: BookingStatus) {
    const filter: any = { postedBy: new Types.ObjectId(userId), isDeleted: false };
    if (status) filter.status = status;

    const requirements = await this.requirementModel
      .find(filter)
      .sort({ createdAt: -1 })
      .populate('postedBy', 'fullName agencyName profileImage membershipType mobile email city state')
      .populate('assignedDriver', RequirementsService.PARTY_SELECT)
      .lean();

    // Manually populate acceptedBy for each requirement
    const allAcceptorIds = [...new Set(
      requirements.flatMap((r: any) => (r.acceptedBy as Types.ObjectId[]) || []).map(String)
    )];
    let acceptorMap: Record<string, any> = {};
    if (allAcceptorIds.length > 0) {
      const acceptors = await this.userModel
        .find({ _id: { $in: allAcceptorIds } })
        .select('fullName agencyName mobile membershipType profileImage')
        .lean();
      acceptorMap = Object.fromEntries(acceptors.map((a: any) => [a._id.toString(), a]));
    }
    for (const req of requirements as any[]) {
      req.acceptedBy = ((req.acceptedBy as Types.ObjectId[]) || [])
        .map((aid: any) => acceptorMap[aid.toString()])
        .filter(Boolean);
    }

    return { message: 'My requirements', data: requirements };
  }
}
