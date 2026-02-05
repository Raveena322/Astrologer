# Setup Guide

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables
Create a `.env.local` file in the root directory:

```env
# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/vedic-rituals

# Razorpay (Get from https://dashboard.razorpay.com)
RAZORPAY_KEY_ID=your_key_id
RAZORPAY_KEY_SECRET=your_key_secret

# For frontend Razorpay integration
NEXT_PUBLIC_RAZORPAY_KEY_ID=your_key_id

# NextAuth (Optional - for authentication)
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate_a_random_secret_here
```

### 3. Run Development Server
```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## MongoDB Setup

### Option 1: Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service
3. Use: `mongodb://localhost:27017/vedic-rituals`

### Option 2: MongoDB Atlas (Cloud)
1. Sign up at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Get connection string
4. Update `MONGODB_URI` in `.env.local`

## Razorpay Setup

1. Sign up at [Razorpay](https://razorpay.com)
2. Go to Settings → API Keys
3. Generate Test/Live keys
4. Add keys to `.env.local`

**Note**: Use Test mode keys for development. Switch to Live keys for production.

## Project Structure

```
SSSITE/
├── app/                    # Next.js App Router
│   ├── api/               # API endpoints
│   ├── admin/             # Admin dashboard
│   ├── booking/           # Booking form
│   ├── dashboard/         # User dashboard
│   └── ...
├── components/            # React components
├── lib/                   # Utilities & models
│   ├── models/           # MongoDB schemas
│   └── db.ts             # Database connection
└── public/               # Static files
```

## Features Implemented

✅ Home page with hero section
✅ Services page with detailed listings
✅ Booking form with file upload
✅ Ask Question quick consultation
✅ User dashboard (bookings, payments)
✅ Admin dashboard (booking management)
✅ Trust & Security page
✅ Razorpay payment integration
✅ MongoDB database models
✅ API routes for all features

## Next Steps

1. **Authentication**: Implement user login/register
2. **File Upload**: Set up file storage for Kundli uploads
3. **Notifications**: Add email/SMS notifications
4. **Real-time Chat**: Integrate chat functionality
5. **Testing**: Add unit and integration tests

## Common Issues

### MongoDB Connection Error
- Check if MongoDB is running
- Verify connection string in `.env.local`
- Ensure network access (for Atlas)

### Razorpay Payment Not Working
- Verify API keys are correct
- Check if using test keys in test mode
- Ensure `NEXT_PUBLIC_RAZORPAY_KEY_ID` is set

### Build Errors
- Run `npm install` again
- Clear `.next` folder: `rm -rf .next`
- Check TypeScript errors: `npm run build`

## Production Deployment

1. **Build the project**
   ```bash
   npm run build
   ```

2. **Deploy to Vercel**
   - Connect GitHub repository
   - Add environment variables
   - Deploy automatically

3. **Update Environment Variables**
   - Use production MongoDB URI
   - Use Razorpay Live keys
   - Set production `NEXTAUTH_URL`

## Support

For issues or questions, check the README.md or contact support.




