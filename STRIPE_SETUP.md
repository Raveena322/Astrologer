# Stripe Payment Setup Guide

## Step 1: Create Stripe Account

1. Go to [Stripe](https://stripe.com)
2. Sign up for an account
3. Complete business verification

## Step 2: Get API Keys

1. Go to **Developers** → **API keys**
2. Copy your **Publishable key** (starts with `pk_`)
3. Copy your **Secret key** (starts with `sk_`)

**Important**: Use **Test keys** for development, **Live keys** for production.

## Step 3: Set Up Webhook

1. Go to **Developers** → **Webhooks**
2. Click **Add endpoint**
3. Enter your webhook URL:
   - Development: `http://localhost:3000/api/stripe/webhook` (use Stripe CLI)
   - Production: `https://yourdomain.com/api/stripe/webhook`
4. Select events to listen to:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `charge.refunded`
5. Copy the **Webhook signing secret** (starts with `whsec_`)

## Step 4: Add Environment Variables

Add to `.env.local`:

```env
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_secret_key_here
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here
```

## Step 5: Install Stripe CLI (for Local Testing)

```bash
# macOS
brew install stripe/stripe-cli/stripe

# Windows (using Scoop)
scoop install stripe

# Or download from: https://stripe.com/docs/stripe-cli
```

## Step 6: Test Webhook Locally

1. Login to Stripe CLI:
   ```bash
   stripe login
   ```

2. Forward webhooks to local server:
   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```

3. Copy the webhook signing secret shown and add to `.env.local`

## Step 7: Test Payment

### Test Cards (Stripe)

- **Success**: `4242 4242 4242 4242`
- **Decline**: `4000 0000 0000 0002`
- **3D Secure**: `4000 0025 0000 3155`

Use any:
- Future expiry date
- Any 3-digit CVC
- Any ZIP code

## API Routes Created

### 1. Create Payment Intent
- **Route**: `/api/stripe/create-payment-intent`
- **Method**: POST
- **Body**:
  ```json
  {
    "amount": 2999,
    "currency": "inr",
    "userId": "user_id",
    "bookingId": "booking_id",
    "questionId": "question_id"
  }
  ```

### 2. Webhook Handler
- **Route**: `/api/stripe/webhook`
- **Method**: POST
- **Purpose**: Handle Stripe webhook events

## Features

✅ Secure card payments
✅ Payment intent creation
✅ Webhook verification
✅ Automatic payment status updates
✅ Error handling
✅ Support for INR currency

## Production Checklist

- [ ] Switch to Live API keys
- [ ] Set up production webhook endpoint
- [ ] Configure webhook signing secret
- [ ] Test all payment scenarios
- [ ] Set up email notifications
- [ ] Configure refund policy
- [ ] Add payment analytics
- [ ] Set up fraud detection

## Troubleshooting

### Payment Intent Creation Fails
- Check `STRIPE_SECRET_KEY` is set correctly
- Verify key is not expired
- Check amount is valid (minimum ₹1)

### Webhook Not Working
- Verify webhook secret is correct
- Check webhook URL is accessible
- Ensure raw body is used (already configured)

### Card Payment Fails
- Use test cards for development
- Check card details are correct
- Verify 3D Secure if required

## Support

- [Stripe Documentation](https://stripe.com/docs)
- [Stripe Support](https://support.stripe.com)

