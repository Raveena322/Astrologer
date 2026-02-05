# Admin Portal Setup Guide

## Overview

The Admin Portal is a separate dashboard for Shastri/Admin users to manage booking requests, accept/reject bookings, and view earnings. Regular users cannot access this portal.

## Admin Email Configuration

**Primary Admin Email**: `misskhicher@gmail.com`

This email is hardcoded as the admin email. Only this email can access the Admin Portal. All other emails will be treated as regular users.

## Setting Up Admin Access

### Method 1: Default Configuration (Already Set)

The admin email `misskhicher@gmail.com` is already configured in the code. Simply:
1. Sign in with `misskhicher@gmail.com`
2. You'll see the "Admin Portal" link in the navigation
3. Click it to access `/admin`

### Method 2: Using Environment Variable (Optional)

If you want to add additional admin emails, you can use the environment variable:

1. Open your `.env.local` file
2. Add the following line:
   ```env
   NEXT_PUBLIC_ADMIN_EMAILS=misskhicher@gmail.com,another-admin@example.com
   ```
   - You can add multiple emails separated by commas
   - `misskhicher@gmail.com` is already included by default

3. Restart your development server:
   ```bash
   npm run dev
   ```

### Method 3: Using Firestore User Role (Optional)

1. Go to Firebase Console → Firestore Database
2. Navigate to the `users` collection
3. Find or create a document with the user's UID
4. Add a field `role` with value `"admin"` or `"shastri"`

Example Firestore document:
```json
{
  "email": "misskhicher@gmail.com",
  "name": "Admin User",
  "phone": "+91 9876543210",
  "role": "admin",
  "createdAt": "2024-01-01T00:00:00Z"
}
```

## Accessing the Admin Portal

1. **Sign in** with `misskhicher@gmail.com` (or any email configured as admin)
2. You'll see **"Admin Portal"** link in the navigation bar (shield icon)
3. Click it to access `/admin`

**Note**: If you sign in with any other email, you'll only see "My Dashboard" and won't have access to the Admin Portal.

## Admin Portal Features

- **View All Bookings**: See all booking requests from users
- **Accept/Reject Bookings**: Manage booking requests
- **View Earnings**: See total earnings and monthly statistics
- **Payment Management**: Track payment status
- **Schedule Management**: View accepted bookings

## User Dashboard vs Admin Portal

### User Dashboard (`/dashboard`)
- **Access**: All authenticated users
- **Purpose**: Users can see their own bookings
- **Features**:
  - View booking status (Pending/Accepted/Rejected)
  - See payment history
  - Download receipts

### Admin Portal (`/admin`)
- **Access**: Only `misskhicher@gmail.com` (or emails configured in environment variable/Firestore)
- **Purpose**: Shastri can manage all bookings
- **Features**:
  - View all booking requests
  - Accept/Reject bookings
  - See client information
  - Manage earnings

## Security

- Admin access is checked on both client and server side
- Non-admin users are automatically redirected to their dashboard
- Admin portal link is hidden from non-admin users in the navigation

## Troubleshooting

### "Access Denied" Error
- Make sure you're signed in with `misskhicher@gmail.com`
- Or add your email to `NEXT_PUBLIC_ADMIN_EMAILS` environment variable
- Or set `role: "admin"` in Firestore for your user
- Restart the dev server after changing environment variables

### Admin Portal Link Not Showing
- Make sure you're signed in with `misskhicher@gmail.com`
- Sign out and sign back in
- Check browser console for any errors
- Verify you're using the correct email address

### Can't Access Admin Portal
- Ensure you're signed in with `misskhicher@gmail.com` (the configured admin email)
- If using a different email, add it to `NEXT_PUBLIC_ADMIN_EMAILS` in `.env.local`
- Try clearing browser cache and signing in again
- Check that the email matches exactly (case-insensitive)

