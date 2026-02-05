# Payment Setup Guide

## Payment Methods Available

1. **Razorpay** (Card, UPI, NetBanking, Wallets)
2. **QR Code** (UPI scan and pay)
3. **Phone Number** (Payment link via phone)

## Razorpay Setup

### Step 1: Create Razorpay Account

1. Go to [Razorpay](https://razorpay.com)
2. Sign up for an account
3. Complete KYC verification

### Step 2: Get API Keys

1. Go to **Settings** → **API Keys**
2. Generate **Test Keys** for development
3. Copy `Key ID` and `Key Secret`

### Step 3: Add to Environment Variables

Add to `.env.local`:

```env
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_key_id
```

### Step 4: Test Payment

1. Use test card: `4111 1111 1111 1111`
2. CVV: Any 3 digits
3. Expiry: Any future date
4. Use test UPI IDs for UPI testing

## QR Code Payment Setup

### Step 1: Get UPI ID

1. Create a UPI ID (e.g., `vedicrituals@paytm`)
2. Update in `components/PaymentOptions.tsx`:
   ```typescript
   const upiId = "your-upi-id@paytm"; // Replace this
   ```

### Step 2: Test QR Code

1. Generate QR code on booking page
2. Scan with any UPI app
3. Verify payment is received

## Phone Number Payment

### How It Works

1. User enters phone number
2. System generates payment link
3. Link sent via SMS/WhatsApp
4. User pays via link

### Setup (Optional - requires SMS gateway)

For production, integrate with:
- Twilio (SMS)
- AWS SNS
- MessageBird
- Or use Razorpay's payment links API

## Payment Flow

1. User creates booking/question
2. System creates order
3. User selects payment method
4. Payment processed
5. Webhook verifies payment
6. Booking confirmed

## Webhook Setup (Production)

1. Go to Razorpay Dashboard → Webhooks
2. Add webhook URL: `https://yourdomain.com/api/payments/webhook`
3. Select events: `payment.captured`, `payment.failed`
4. Add webhook secret to environment variables

## Testing

### Test Cards (Razorpay)

- **Success**: `4111 1111 1111 1111`
- **Failure**: `4000 0000 0000 0002`
- **3D Secure**: `4012 0010 3714 1112`

### Test UPI IDs

- `success@razorpay`
- `failure@razorpay`

## Security Notes

- Never expose `RAZORPAY_KEY_SECRET` in frontend
- Always verify payment signatures
- Use HTTPS in production
- Implement rate limiting
- Log all payment attempts

## Production Checklist

- [ ] Switch to Live API keys
- [ ] Set up webhooks
- [ ] Configure payment success/failure pages
- [ ] Test all payment methods
- [ ] Set up payment notifications
- [ ] Configure refund policy
- [ ] Add payment analytics
- [ ] Set up fraud detection




