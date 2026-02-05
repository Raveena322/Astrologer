import mongoose, { Schema, Document } from 'mongoose';

export interface IReview extends Document {
  bookingId: string; // Reference to booking
  userId: string; // Firebase UID of reviewer
  userName?: string; // Reviewer's name
  rating: number; // 1-5 stars
  reviewText?: string; // Optional text review
  status: 'pending' | 'approved' | 'rejected'; // Admin approval
  adminNotes?: string; // Admin can add notes
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    bookingId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    userName: { type: String },
    rating: { 
      type: Number, 
      required: true, 
      min: 1, 
      max: 5,
      validate: {
        validator: Number.isInteger,
        message: 'Rating must be an integer between 1 and 5'
      }
    },
    reviewText: { type: String, maxlength: 1000 },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    adminNotes: { type: String },
  },
  { timestamps: true }
);

// Compound index for efficient queries
ReviewSchema.index({ bookingId: 1, userId: 1 }, { unique: true });

export default mongoose.models.Review || mongoose.model<IReview>('Review', ReviewSchema);

