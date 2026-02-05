import mongoose, { Schema, Document } from 'mongoose';

export interface IPayment extends Document {
  user: string; // Firebase UID
  booking?: mongoose.Types.ObjectId;
  question?: mongoose.Types.ObjectId;
  amount: number;
  currency: string;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    user: { type: String, required: true },
    booking: { type: Schema.Types.ObjectId, ref: 'Booking' },
    question: { type: Schema.Types.ObjectId, ref: 'Question' },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'INR' },
    razorpayOrderId: { type: String },
    razorpayPaymentId: { type: String },
    razorpaySignature: { type: String },
    status: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

export default mongoose.models.Payment || mongoose.model<IPayment>('Payment', PaymentSchema);
