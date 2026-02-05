import { z } from 'zod';

// Booking validation schema
export const bookingSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
  userName: z.string().optional(), // User's name for admin display
  userEmail: z.string().email().optional().or(z.literal('')), // User's email for admin display
  userPhone: z.string().optional(), // User's phone for admin display
  serviceType: z.string().min(1, 'Service type is required'),
  serviceName: z.string().min(1, 'Service name is required'),
  // Accept date as non-empty string; backend will parse and validate
  preferredDate: z.string().min(1, 'Preferred date is required'),
  preferredTime: z.string().min(1, 'Preferred time is required'),
  location: z.string().optional(),
  message: z.string().min(5, 'Message must be at least 5 characters'),
  kundliFile: z.string().optional(),
  // Coerce amount from string/number to number
  amount: z.coerce.number().positive('Amount must be positive'),
});

// Question validation schema
export const questionSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
  question: z.string().min(10, 'Question must be at least 10 characters'),
});

// Payment validation schema
export const paymentOrderSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  currency: z.string().default('INR'),
  receipt: z.string().optional(),
  notes: z.record(z.string()).optional(),
});

// Booking update schema
export const bookingUpdateSchema = z.object({
  status: z.enum(['pending', 'accepted', 'rejected', 'completed', 'cancelled']).optional(),
  confirmedDate: z.string().or(z.date()).optional(),
  confirmedTime: z.string().optional(),
  rejectionReason: z.string().optional(),
});

// Payment verification schema
export const paymentVerifySchema = z.object({
  razorpay_order_id: z.string().min(1, 'Order ID is required'),
  razorpay_payment_id: z.string().min(1, 'Payment ID is required'),
  razorpay_signature: z.string().min(1, 'Signature is required'),
  bookingId: z.string().optional(),
  questionId: z.string().optional(),
});

// Review validation schema
export const reviewSchema = z.object({
  bookingId: z.string().min(1, 'Booking ID is required'),
  userId: z.string().min(1, 'User ID is required'),
  userName: z.string().optional(),
  rating: z.number().int().min(1).max(5, 'Rating must be between 1 and 5'),
  reviewText: z.string().max(1000, 'Review text must be less than 1000 characters').optional(),
});

// Review update schema (for admin approval)
export const reviewUpdateSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
  adminNotes: z.string().optional(),
});
