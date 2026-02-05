import mongoose, { Schema, Document } from 'mongoose';

// We use Firebase Auth, so user IDs are Firebase UID strings, not Mongo ObjectIds
export interface IBooking extends Document {
  user: string; // Firebase UID
  userName?: string; // User's name for admin display
  userEmail?: string; // User's email for admin display
  userPhone?: string; // User's phone for admin display
  serviceType: string;
  serviceName: string;
  preferredDate: Date;
  preferredTime: string;
  location?: string;
  message: string;
  kundliFile?: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';
  amount: number;
  confirmedDate?: Date;
  confirmedTime?: string;
  rejectionReason?: string;
  paymentStatus: 'pending' | 'paid' | 'refunded';
  paymentId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    // Store Firebase UID string directly
    user: { type: String, required: true },
    // User details for admin dashboard (optional, stored at booking time)
    userName: { type: String },
    userEmail: { type: String },
    userPhone: { type: String },
    serviceType: { type: String, required: true },
    serviceName: { type: String, required: true },
    preferredDate: { type: Date, required: true },
    preferredTime: { type: String, required: true },
    location: { type: String },
    message: { type: String, required: true },
    kundliFile: { type: String },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'completed', 'cancelled'],
      default: 'pending',
    },
    amount: { type: Number, required: true },
    confirmedDate: { type: Date },
    confirmedTime: { type: String },
    rejectionReason: { type: String },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'refunded'],
      default: 'pending',
    },
    paymentId: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.Booking || mongoose.model<IBooking>('Booking', BookingSchema);
