import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { db } from '@/lib/firebase/config';
import { doc, updateDoc, getDoc } from 'firebase/firestore';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-12-18.acacia',
});

// Disable body parsing for webhook - we need raw body
export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json(
      { error: 'No signature provided' },
      { status: 400 }
    );
  }

  if (!process.env.STRIPE_WEBHOOK_SECRET) {
    return NextResponse.json(
      { error: 'Webhook secret not configured' },
      { status: 500 }
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message);
    return NextResponse.json(
      { error: `Webhook Error: ${err.message}` },
      { status: 400 }
    );
  }

  // Handle the event
  try {
    switch (event.type) {
      case 'payment_intent.succeeded':
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.log('✅ Payment successful:', paymentIntent.id);

        // Update booking/question payment status in Firestore
        const { bookingId, questionId, userId } = paymentIntent.metadata;

        if (bookingId) {
          const bookingRef = doc(db, 'bookings', bookingId);
          await updateDoc(bookingRef, {
            paymentStatus: 'paid',
            paymentId: paymentIntent.id,
            paymentMethod: 'stripe',
            paidAt: new Date(),
          });
        }

        if (questionId) {
          const questionRef = doc(db, 'questions', questionId);
          await updateDoc(questionRef, {
            paymentStatus: 'paid',
            paymentId: paymentIntent.id,
            paymentMethod: 'stripe',
            paidAt: new Date(),
          });
        }

        // TODO: Send confirmation email/SMS
        break;

      case 'payment_intent.payment_failed':
        const failedPayment = event.data.object as Stripe.PaymentIntent;
        console.log('❌ Payment failed:', failedPayment.id);

        // Update payment status to failed
        const { bookingId: failedBookingId, questionId: failedQuestionId } = failedPayment.metadata;

        if (failedBookingId) {
          const bookingRef = doc(db, 'bookings', failedBookingId);
          await updateDoc(bookingRef, {
            paymentStatus: 'failed',
            paymentError: failedPayment.last_payment_error?.message || 'Payment failed',
          });
        }

        if (failedQuestionId) {
          const questionRef = doc(db, 'questions', failedQuestionId);
          await updateDoc(questionRef, {
            paymentStatus: 'failed',
            paymentError: failedPayment.last_payment_error?.message || 'Payment failed',
          });
        }
        break;

      case 'charge.refunded':
        const refund = event.data.object as Stripe.Charge;
        console.log('💰 Refund processed:', refund.id);
        // Handle refund logic
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('Error processing webhook:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}

