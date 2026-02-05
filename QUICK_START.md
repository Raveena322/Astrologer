# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Firebase

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project
3. Enable Authentication:
   - Email/Password
   - Google
   - Phone (optional)
4. Create Firestore database (test mode)
5. Copy your Firebase config

### 3. Set Up Environment Variables

Create `.env.local`:

```env
# Firebase (Required)
NEXT_PUBLIC_FIREBASE_API_KEY=your_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# MongoDB (Optional - for backend API)
MONGODB_URI=mongodb://localhost:27017/vedic-rituals

# Razorpay (Optional - for payments)
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_key_id
```

### 4. Run Development Server

```bash
npm run dev
```

Visit: http://localhost:3000

## 🎯 Test the Features

### Authentication
1. Go to `/login`
2. Try signing up with email/password
3. Try Google sign-in
4. Try phone authentication (if enabled)

### Booking
1. Sign in
2. Go to `/booking`
3. Fill out the form
4. Complete payment

### Payment Options
1. Create a booking
2. Choose payment method:
   - Razorpay (Card/UPI)
   - QR Code
   - Phone Number

### Dashboard
1. Go to `/dashboard`
2. View your bookings
3. Check payment history

## 📱 Pages Available

- `/` - Home page
- `/login` - Sign in/Sign up
- `/services` - View all services
- `/booking` - Book a service (requires login)
- `/ask-question` - Quick consultation (requires login)
- `/dashboard` - User dashboard (requires login)
- `/admin` - Admin dashboard
- `/trust` - Trust & security info

## 🔧 Troubleshooting

### Firebase Not Working
- Check environment variables are set
- Verify Firebase project is created
- Ensure authentication methods are enabled

### Payment Not Working
- Check Razorpay keys are set
- Use test keys for development
- Verify UPI ID is configured for QR code

### Build Errors
- Clear `.next` folder: `rm -rf .next`
- Reinstall: `rm -rf node_modules && npm install`
- Check TypeScript errors: `npm run build`

## 📚 Next Steps

- Read [FIREBASE_SETUP.md](./FIREBASE_SETUP.md) for detailed Firebase setup
- Read [PAYMENT_SETUP.md](./PAYMENT_SETUP.md) for payment configuration
- Check [README.md](./README.md) for full documentation

## 🎉 You're Ready!

Your Vedic Rituals booking platform is now running with:
- ✅ Firebase Authentication
- ✅ Multiple Payment Options
- ✅ Protected Routes
- ✅ User Dashboard
- ✅ Booking System

Happy coding! 🕉️




