import { NextRequest } from 'next/server';
import crypto from 'crypto';
import connectDB from '@/lib/db';
import Payment from '@/lib/models/Payment';
import Booking from '@/lib/models/Booking';
import Question from '@/lib/models/Question';
import { paymentVerifySchema } from '@/lib/validations';
import { successResponse, errorResponse, validationErrorResponse } from '@/lib/api-utils';

const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET || '';

export async function POST(request: NextRequest) {
  try {
    // Check if Razorpay is configured
    if (!RAZORPAY_KEY_SECRET) {
      return errorResponse(
        'Razorpay is not configured. Please set RAZORPAY_KEY_SECRET environment variable.',
        500
      );
    }

    await connectDB();

    const body = await request.json();
    
    // Validate request body
    const validationResult = paymentVerifySchema.safeParse(body);
    if (!validationResult.success) {
      const errors: Record<string, string[]> = {};
      validationResult.error.errors.forEach((err) => {
        const path = err.path.join('.');
        if (!errors[path]) errors[path] = [];
        errors[path].push(err.message);
      });
      return validationErrorResponse(errors);
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      bookingId,
      questionId,
    } = validationResult.data;

    const userId = body.userId;
    const amount = body.amount;

    if (!userId) {
      return errorResponse('User ID is required', 400);
    }

    if (!amount || amount <= 0) {
      return errorResponse('Valid amount is required', 400);
    }

    // Verify signature
    const generatedSignature = crypto
      .createHmac('sha256', RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (generatedSignature !== razorpay_signature) {
      console.error('Payment signature verification failed', {
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        expected: generatedSignature,
        received: razorpay_signature,
      });
      return errorResponse('Invalid payment signature', 400);
    }

    // Check if payment already exists
    const existingPayment = await Payment.findOne({
      razorpayPaymentId: razorpay_payment_id,
    });

    if (existingPayment) {
      return successResponse(
        existingPayment,
        'Payment already verified',
        200
      );
    }

    // Verify booking/question exists if provided
    if (bookingId) {
      const booking = await Booking.findById(bookingId);
      if (!booking) {
        return errorResponse('Booking not found', 404);
      }
      if (booking.user.toString() !== userId) {
        return errorResponse('Booking does not belong to this user', 403);
      }
    }

    if (questionId) {
      const question = await Question.findById(questionId);
      if (!question) {
        return errorResponse('Question not found', 404);
      }
      if (question.user.toString() !== userId) {
        return errorResponse('Question does not belong to this user', 403);
      }
    }

    // Create payment record
    const payment = new Payment({
      user: userId,
      booking: bookingId,
      question: questionId,
      amount,
      currency: 'INR',
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      status: 'completed',
    });

    await payment.save();

    // Update booking/question payment status
    if (bookingId) {
      await Booking.findByIdAndUpdate(bookingId, {
        paymentStatus: 'paid',
        paymentId: payment._id,
      });
    }

    if (questionId) {
      await Question.findByIdAndUpdate(questionId, {
        paymentStatus: 'paid',
        paymentId: payment._id,
      });
    }

    return successResponse(payment, 'Payment verified successfully');
  } catch (error: any) {
    console.error('Payment verification error:', error);
    return errorResponse(
      error.message || 'Failed to verify payment',
      500,
      'An error occurred while verifying the payment'
    );
  }
}




