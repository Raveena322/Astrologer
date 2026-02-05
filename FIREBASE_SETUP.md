# Firebase Authentication Setup Guide

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Add project" or select an existing project
3. Follow the setup wizard

## Step 2: Enable Authentication Methods

1. In Firebase Console, go to **Authentication** → **Sign-in method**
2. Enable the following providers:
   - **Email/Password**: Enable
   - **Google**: Enable (add your OAuth consent screen)
   - **Phone**: Enable (requires verification)

### For Google Sign-In:
- Go to Google Cloud Console
- Create OAuth 2.0 credentials
- Add authorized domains
- Copy Client ID and Client Secret to Firebase

### For Phone Authentication:
- Firebase will handle this automatically
- Make sure your project has billing enabled (free tier available)

## Step 3: Get Firebase Configuration

1. In Firebase Console, go to **Project Settings** (gear icon)
2. Scroll down to "Your apps"
3. Click the web icon (`</>`) to add a web app
4. Register your app (e.g., "Vedic Rituals Web")
5. Copy the configuration object

## Step 4: Add Environment Variables

Create a `.env.local` file in your project root:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

## Step 5: Set Up Firestore Database

1. Go to **Firestore Database** in Firebase Console
2. Click "Create database"
3. Choose "Start in test mode" (for development)
4. Select a location close to your users

### Security Rules (for production):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    match /bookings/{bookingId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if request.auth != null && 
        (resource.data.userId == request.auth.uid || 
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
    }
  }
}
```

## Step 6: Enable Firestore in Code

The Firestore is already configured in `lib/firebase/config.ts`. Make sure your environment variables are set correctly.

## Testing Authentication

1. Start your dev server: `npm run dev`
2. Go to `/login`
3. Try signing up with email/password
4. Try Google sign-in
5. Try phone authentication

## Troubleshooting

### Phone Authentication Not Working
- Make sure billing is enabled (even free tier)
- Check that reCAPTCHA is loading (check browser console)
- Verify phone number format (+91 for India)

### Google Sign-In Not Working
- Check OAuth consent screen is configured
- Verify authorized domains in Google Cloud Console
- Check Firebase authorized domains

### Firestore Permission Denied
- Check security rules
- Verify user is authenticated
- Check Firestore indexes if using complex queries

## Production Checklist

- [ ] Update Firestore security rules
- [ ] Add authorized domains in Firebase
- [ ] Set up custom domain (optional)
- [ ] Enable App Check (recommended)
- [ ] Set up email templates
- [ ] Configure OAuth consent screen properly
- [ ] Test all authentication methods
- [ ] Set up error monitoring

## Support

For Firebase-specific issues, check:
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Support](https://firebase.google.com/support)




