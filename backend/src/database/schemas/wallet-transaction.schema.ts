import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type WalletTransactionDocument = WalletTransaction & Document;

@Schema({ timestamps: true, collection: 'walletTransactions' })
export class WalletTransaction {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  /** Which of the user's two wallets this row belongs to: 'main' is the
   *  driver/vendor wallet, 'customer' the customer-mode one. Rows written before
   *  the customer wallet existed carry no value, so reads of the main wallet
   *  match "not customer" rather than "== main" (no backfill needed). */
  @Prop({ type: String, enum: ['main', 'customer'], default: 'main' })
  wallet: string;

  @Prop({ required: true }) // amount in rupees
  amount: number;

  @Prop({ type: String, enum: ['credit', 'debit'], default: 'credit' })
  type: string;

  @Prop({ type: String, enum: ['pending', 'success', 'failed'], default: 'pending' })
  status: string;

  @Prop()
  razorpayOrderId: string;

  @Prop()
  razorpayPaymentId: string;

  /** Razorpay UPI-QR id for a "Pay by QR" top-up. The QR has no callback, so
   *  the app polls and the server reconciles against Razorpay using this. */
  @Prop()
  razorpayQrId: string;

  @Prop()
  note: string;

  // Set when the transaction is an admin manual adjustment (audit trail).
  @Prop({ type: Types.ObjectId, ref: 'User' })
  adminId: Types.ObjectId;

  // 'razorpay' (top-up), 'admin' (manual adjustment), 'withdrawal' (debit for a
  // withdrawal request), 'refund' (credit back on a rejected withdrawal) or
  // 'transfer' (wallet-to-wallet between users).
  @Prop({
    type: String,
    // 'booking' = the customer spent wallet money on a booking advance.
    enum: ['razorpay', 'admin', 'withdrawal', 'refund', 'transfer', 'hold', 'release', 'settle', 'booking'],
    default: 'razorpay',
  })
  source: string;

  /** The other user in a wallet-to-wallet transfer (sender on a credit, recipient on a debit). */
  @Prop({ type: Types.ObjectId, ref: 'User' })
  counterpartyId: Types.ObjectId;

  /** The customer booking a hold/release/settle relates to (ledger audit trail). */
  @Prop({ type: Types.ObjectId, ref: 'CustomerBooking' })
  bookingRef: Types.ObjectId;

  /** The requirement a commission settle relates to. Same purpose as
   *  `bookingRef`, for the other kind of booking — the wallet screen uses it to
   *  show the route ("Rajkot → Jamnagar") next to the amount, instead of only a
   *  booking id the driver has to go and look up. */
  @Prop({ type: Types.ObjectId, ref: 'Requirement' })
  requirementRef: Types.ObjectId;
}

export const WalletTransactionSchema = SchemaFactory.createForClass(WalletTransaction);
WalletTransactionSchema.index({ userId: 1, createdAt: -1 });
WalletTransactionSchema.index({ userId: 1, wallet: 1, createdAt: -1 });
