import { NextRequest } from 'next/server';
import Razorpay from 'razorpay';
import { paymentOrderSchema } from '@/lib/validations';
import { successResponse, errorResponse, validationErrorResponse } from '@/lib/api-utils';

// Ensure this route runs in the Node.js runtime (required for Razorpay SDK)
export const runtime = 'nodejs';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || '',
  key_secret: process.env.RAZORPAY_KEY_SECRET || '',
});

export async function POST(request: NextRequest) {
  try {
    // Check if Razorpay is configured
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
      return errorResponse(
        'Razorpay is not configured. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET environment variables.',
        500
      );
    }

    const body = await request.json();
    
    // Validate request body
    const validationResult = paymentOrderSchema.safeParse(body);
    if (!validationResult.success) {
      const errors: Record<string, string[]> = {};
      validationResult.error.errors.forEach((err) => {
        const path = err.path.join('.');
        if (!errors[path]) errors[path] = [];
        errors[path].push(err.message);
      });
      return validationErrorResponse(errors);
    }

    const { amount, currency = 'INR', receipt, notes } = validationResult.data;

    // Validate amount (minimum ₹1)
    if (amount < 1) {
      return errorResponse('Amount must be at least ₹1', 400);
    }

    // Generate receipt if not provided
    const orderReceipt = receipt || `receipt_${Date.now()}`;

    const options = {
      amount: Math.round(amount * 100), // Convert to paise
      currency,
      receipt: orderReceipt,
      notes: notes || {},
    };

    const order = await razorpay.orders.create(options);

    return successResponse({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
    }, 'Order created successfully');
  } catch (error: any) {
    console.error('Razorpay order creation error:', error);
    
    // Handle Razorpay specific errors
    if (error.error) {
      return errorResponse(
        error.error.description || 'Failed to create payment order',
        400
      );
    }

    return errorResponse(
      error.message || 'Failed to create payment order',
      500,
      'An error occurred while creating the payment order'
    );
  }
}




