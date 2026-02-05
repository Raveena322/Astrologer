import { initializeApp, getApps, FirebaseApp } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";
import { getFirestore, Firestore, enableIndexedDbPersistence } from "firebase/firestore";

// NOTE:
// - Firebase web "apiKey" is not a secret; it's safe to use on the client.
// - Using your provided config here makes the project work immediately without needing `.env.local`.
//   If you prefer env-based config later, we can switch this back to `process.env.NEXT_PUBLIC_*`.
const firebaseConfig = {
  apiKey: "AIzaSyDFMvW1SHgyHYnRGTQxjoqvWnNETa5VmaM",
  authDomain: "astrologer-e4950.firebaseapp.com",
  projectId: "astrologer-e4950",
  storageBucket: "astrologer-e4950.firebasestorage.app",
  messagingSenderId: "959691947465",
  appId: "1:959691947465:web:15654ea4e9c97448103c18",
  measurementId: "G-K40Z6QRV50",
};

// Initialize Firebase
let app: FirebaseApp;
let auth: Auth;
let db: Firestore;

if (typeof window !== 'undefined') {
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);

  // Enable offline persistence (optional, helps with offline errors)
  try {
    enableIndexedDbPersistence(db).catch((err) => {
      if (err.code === 'failed-precondition') {
        // Multiple tabs open, persistence can only be enabled in one tab at a time
        console.warn('Firestore persistence already enabled in another tab');
      } else if (err.code === 'unimplemented') {
        // Browser doesn't support persistence
        console.warn('Firestore persistence not supported in this browser');
      } else {
        console.warn('Firestore persistence error:', err);
      }
    });
  } catch (error) {
    // Ignore persistence errors
  }
} else {
  // Server-side: create minimal instances
  app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

export { app, auth, db };


