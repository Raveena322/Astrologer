import mongoose, { Schema, Document } from 'mongoose';

export interface IAvailability extends Document {
  date: Date; // Specific date
  timeSlots: {
    start: string; // e.g., "09:00"
    end: string; // e.g., "12:00"
    isAvailable: boolean;
    bookingId?: string; // If booked, reference the booking
  }[];
  isHoliday?: boolean; // Mark entire day as unavailable
  notes?: string; // Admin notes
  createdAt: Date;
  updatedAt: Date;
}

const AvailabilitySchema = new Schema<IAvailability>(
  {
    date: { 
      type: Date, 
      required: true, 
      unique: true,
      index: true,
    },
    timeSlots: [{
      start: { type: String, required: true }, // Format: "HH:MM"
      end: { type: String, required: true },
      isAvailable: { type: Boolean, default: true },
      bookingId: { type: String },
    }],
    isHoliday: { type: Boolean, default: false },
    notes: { type: String },
  },
  { timestamps: true }
);

// Index for efficient date queries
AvailabilitySchema.index({ date: 1 });

export default mongoose.models.Availability || mongoose.model<IAvailability>('Availability', AvailabilitySchema);

