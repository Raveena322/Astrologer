# Vedic Rituals & Astrology Booking Platform

A comprehensive web platform for booking authentic Vedic rituals (Havan, Pooja, Katha) and astrology consultations.

## 🌟 Features

### Core Features
- **Home Page** - Beautiful landing page with hero section, services overview, and trust indicators
- **Services Page** - Detailed service listings with pricing and features
- **Booking System** - Complete booking form for rituals and consultations
- **Ask Question** - Quick consultation feature for small doubts
- **User Dashboard** - Manage bookings, payments, and chat
- **Admin Dashboard** - Shastri portal for managing bookings, schedule, and payments

### Authentication & Security
- **Firebase Authentication** - Email/Password, Google Sign-In, Phone Authentication
- **Protected Routes** - Secure access to user dashboard and booking pages
- **User Management** - Profile management with Firestore

### Trust & Payment
- **Multiple Payment Options** - Razorpay (Card/UPI/NetBanking), QR Code, Phone Payment
- **Secure Payments** - SSL encrypted, payment verification
- **Trust Section** - Identity verification, security badges, refund policy
- **Payment Tracking** - Complete payment history and receipts

### User Features
- View booking status (Pending/Accepted/Rejected/Completed) with clear notifications
- See if booking is accepted or rejected
- Payment history
- Download receipts
- Chat with Shastri (coming soon)

### Admin Features (Separate Portal)
- **Access Control**: Only admin users can access (via email or Firestore role)
- Accept/Reject booking requests
- View all bookings with client information
- Manage schedule
- View earnings and withdraw funds
- Analytics dashboard

## 🚀 Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript
- **Styling**: Tailwind CSS
- **Database**: MongoDB with Mongoose + Firebase Firestore
- **Authentication**: Firebase Auth (Email, Google, Phone)
- **Payment**: Razorpay + QR Code + Phone Payment

## 📦 Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd SSSITE
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.local.example .env.local
   ```
   Edit `.env.local` and add your:
   - Firebase configuration (see [FIREBASE_SETUP.md](./FIREBASE_SETUP.md))
   - MongoDB connection string
   - Razorpay API keys (see [PAYMENT_SETUP.md](./PAYMENT_SETUP.md))
   - Admin emails: `NEXT_PUBLIC_ADMIN_EMAILS=admin@example.com` (see [ADMIN_SETUP.md](./ADMIN_SETUP.md))

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔧 Configuration

### Firebase Setup
See detailed guide: [FIREBASE_SETUP.md](./FIREBASE_SETUP.md)

1. Create Firebase project at [Firebase Console](https://console.firebase.google.com)
2. Enable Authentication (Email, Google, Phone)
3. Create Firestore database
4. Copy configuration to `.env.local`

### MongoDB Setup
1. Create a MongoDB database (local or Atlas)
2. Update `MONGODB_URI` in `.env.local`

### Payment Setup
See detailed guide: [PAYMENT_SETUP.md](./PAYMENT_SETUP.md)

1. Sign up at [Razorpay](https://razorpay.com)
2. Get your API keys from the dashboard
3. Update Razorpay keys in `.env.local`
4. Configure UPI ID for QR code payments

### Admin Portal Setup
See detailed guide: [ADMIN_SETUP.md](./ADMIN_SETUP.md)

**Admin Email**: `misskhicher@gmail.com` (configured by default)

1. Sign in with `misskhicher@gmail.com` to access the Admin Portal
2. All other emails will be regular users (can only access their dashboard)
3. Optional: Add more admin emails to `.env.local`: `NEXT_PUBLIC_ADMIN_EMAILS=misskhicher@gmail.com,other@example.com`

## 📁 Project Structure

```
SSSITE/
├── app/
│   ├── api/              # API routes
│   │   ├── bookings/     # Booking endpoints
│   │   ├── questions/     # Question endpoints
│   │   └── payments/     # Payment endpoints
│   ├── admin/            # Admin dashboard
│   ├── booking/          # Booking form
│   ├── dashboard/        # User dashboard
│   ├── services/         # Services page
│   ├── ask-question/     # Quick consultation
│   ├── trust/            # Trust & security page
│   ├── layout.tsx        # Root layout
│   └── page.tsx          # Home page
├── components/           # React components
│   ├── Navbar.tsx
│   └── Footer.tsx
├── lib/
│   ├── models/          # MongoDB models
│   │   ├── User.ts
│   │   ├── Booking.ts
│   │   ├── Question.ts
│   │   └── Payment.ts
│   └── db.ts            # Database connection
└── public/              # Static assets
```

## 🎨 Design Features

- **Spiritual Theme**: Warm colors (orange, amber, yellow) representing Vedic traditions
- **Responsive Design**: Mobile-first approach, works on all devices
- **Modern UI**: Clean, professional interface with smooth animations
- **Trust Indicators**: Security badges, verification marks, SSL indicators

## 📝 API Endpoints

### Bookings
- `POST /api/bookings` - Create a new booking
- `GET /api/bookings?userId=xxx&status=xxx` - Get bookings
- `PATCH /api/bookings/[id]` - Update booking status

### Questions
- `POST /api/questions` - Submit a question
- `GET /api/questions?userId=xxx` - Get questions

### Payments
- `POST /api/payments/create-order` - Create Razorpay order
- `POST /api/payments/verify` - Verify payment signature

## 🔐 Security Features

- SSL encryption for all transactions
- Secure payment processing via Razorpay
- Payment signature verification
- Environment variables for sensitive data

## ✅ Implemented Features

- ✅ Firebase Authentication (Email, Google, Phone)
- ✅ Protected Routes
- ✅ Multiple Payment Options (Razorpay, QR Code, Phone)
- ✅ User Dashboard with authentication
- ✅ Booking system with payment integration

## 🚧 Future Enhancements

- [ ] Real-time chat with Shastri
- [ ] Email/SMS notifications
- [ ] Review and rating system
- [ ] Multi-language support (Hindi, English)
- [ ] Digital reports (PDF downloads)
- [ ] Calendar integration for scheduling
- [ ] WhatsApp integration for notifications
- [ ] Location-based travel charges
- [ ] Festival packages
- [ ] File upload for Kundli (cloud storage)

## 📄 License

This project is private and proprietary.

## 👥 Support & Contact

- **Email**: contact@vedicrituals.com
- **Phone**: 8307002049
- **Location**: Haryana, India

## 📋 Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# MongoDB
MONGODB_URI=your_mongodb_connection_string

# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id

# Razorpay (Optional)
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# Admin Access
NEXT_PUBLIC_ADMIN_EMAILS=misskhicher@gmail.com
```

## 🎯 Quick Start

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   - Copy `.env.local.example` to `.env.local` (if exists)
   - Add your Firebase, MongoDB, and Razorpay credentials

3. **Run development server**
   ```bash
   npm run dev
   ```

4. **Open browser**
   - Navigate to `http://localhost:3000`

## 🔑 Admin Access

- **Default Admin Email**: `misskhicher@gmail.com`
- Only this email can access the Admin Portal (`/admin`)
- All other users can only access their User Dashboard (`/dashboard`)
- See [ADMIN_SETUP.md](./ADMIN_SETUP.md) for more details

## 📱 User Roles

### Regular Users
- Can sign up and sign in
- Can book services
- Can view their own bookings
- Can see booking status (Pending/Accepted/Rejected)
- Access limited to User Dashboard

### Admin Users (misskhicher@gmail.com)
- Can access Admin Portal
- Can view all bookings
- Can accept/reject booking requests
- Can see client information
- Can manage earnings

## 🛠️ Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

### Project Structure

```
SSSITE/
├── app/                    # Next.js App Router
│   ├── api/               # API routes (backend)
│   │   ├── bookings/      # Booking CRUD operations
│   │   ├── questions/     # Question submissions
│   │   └── payments/      # Payment processing
│   ├── admin/             # Admin dashboard (protected)
│   ├── booking/           # Booking form page
│   ├── dashboard/         # User dashboard (protected)
│   ├── login/             # Authentication page
│   ├── services/          # Services listing
│   ├── ask-question/      # Quick consultation
│   └── trust/             # Trust & security info
├── components/            # Reusable React components
│   ├── Navbar.tsx         # Navigation bar
│   ├── Footer.tsx         # Footer component
│   ├── PaymentOptions.tsx # Payment method selection
│   └── Toast.tsx          # Toast notifications
├── contexts/              # React contexts
│   └── AuthContext.tsx    # Authentication context
├── lib/                   # Utility libraries
│   ├── models/            # MongoDB Mongoose models
│   ├── db.ts              # Database connection
│   ├── firebase/          # Firebase configuration
│   └── validations.ts     # Zod validation schemas
└── public/                # Static assets
```

## 🔒 Security

- **Authentication**: Firebase Auth with email, Google, and phone
- **Protected Routes**: Separate admin and user portals
- **Payment Security**: Razorpay signature verification
- **Environment Variables**: Sensitive data stored in `.env.local`
- **Input Validation**: Zod schemas for all API requests

## 📊 Database

- **MongoDB**: Stores bookings, questions, and payments
- **Firestore**: Stores user profiles and authentication data
- **Models**: Booking, Question, Payment, User

## 🎨 Styling

- **Framework**: Tailwind CSS
- **Theme**: Vedic/spiritual colors (orange, amber, yellow)
- **Responsive**: Mobile-first design
- **Icons**: Lucide React

## 🐛 Troubleshooting

### Common Issues

1. **"Missing MONGODB_URI" error**
   - Add `MONGODB_URI` to `.env.local`
   - Restart dev server

2. **Firebase authentication errors**
   - Check Firebase configuration in `.env.local`
   - Verify Firebase project settings
   - See [FIREBASE_SETUP.md](./FIREBASE_SETUP.md)

3. **Admin portal access denied**
   - Sign in with `misskhicher@gmail.com`
   - Check `NEXT_PUBLIC_ADMIN_EMAILS` in `.env.local`
   - See [ADMIN_SETUP.md](./ADMIN_SETUP.md)

4. **Payment errors**
   - Verify Razorpay keys in `.env.local`
   - Check payment gateway configuration
   - See [PAYMENT_SETUP.md](./PAYMENT_SETUP.md)

## 📚 Documentation

- [ADMIN_SETUP.md](./ADMIN_SETUP.md) - Admin portal setup guide
- [FIREBASE_SETUP.md](./FIREBASE_SETUP.md) - Firebase configuration
- [PAYMENT_SETUP.md](./PAYMENT_SETUP.md) - Payment gateway setup
- [FRONTEND_BACKEND_STRUCTURE.md](./FRONTEND_BACKEND_STRUCTURE.md) - Project structure
- [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) - Feature summary

## 📄 License

This project is private and proprietary.

**Copyright © 2026 Vedic Rituals. Raveena Choudhary - All rights reserved.**

---

Built with ❤️ for authentic Vedic traditions

