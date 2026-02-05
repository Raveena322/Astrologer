import mongoose, { Schema, Document } from 'mongoose';

// Store Firebase UID string for user
export interface IQuestion extends Document {
  user: string;
  question: string;
  answer?: string;
  status: 'pending' | 'answered';
  amount: number;
  paymentStatus: 'pending' | 'paid';
  paymentId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const QuestionSchema = new Schema<IQuestion>(
  {
    user: { type: String, required: true },
    question: { type: String, required: true },
    answer: { type: String },
    status: {
      type: String,
      enum: ['pending', 'answered'],
      default: 'pending',
    },
    amount: { type: Number, default: 299 },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid'],
      default: 'pending',
    },
    paymentId: { type: String },
  },
  { timestamps: true }
);

export default mongoose.models.Question || mongoose.model<IQuestion>('Question', QuestionSchema);
