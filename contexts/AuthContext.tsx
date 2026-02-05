"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  updateProfile,
  ConfirmationResult,
} from 'firebase/auth';
import { auth } from '@/lib/firebase/config';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string, phone: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithPhone: (phoneNumber: string) => Promise<{ verificationId: string } | null>;
  verifyPhoneCode: (code: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [recaptchaVerifier, setRecaptchaVerifier] = useState<RecaptchaVerifier | null>(null);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      // Set user immediately to avoid blocking UI
      setUser(user);
      setLoading(false);
      
      // Sync user data with Firestore in the background (non-blocking)
      if (user) {
        // Don't await - let it run in background
        (async () => {
          try {
            // Sync user data with Firestore (only if online)
            if (typeof window !== 'undefined' && navigator.onLine) {
              try {
                const userDoc = await getDoc(doc(db, 'users', user.uid));
                if (!userDoc.exists()) {
                  await setDoc(doc(db, 'users', user.uid), {
                    email: user.email,
                    name: user.displayName || '',
                    phone: user.phoneNumber || '',
                    createdAt: new Date(),
                  });
                }
              } catch (firestoreError: any) {
                // If Firestore is offline, just set the user without syncing
                console.warn('Firestore offline, skipping user sync:', firestoreError.message);
              }
            }
          } catch (error: any) {
            console.warn('Error syncing user data:', error.message);
          }
        })();
      }
    });

    return () => unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signUp = async (email: string, password: string, name: string, phone: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(userCredential.user, { displayName: name });
    
    // Save user data to Firestore in background (non-blocking for faster sign-up)
    // Don't await - let it run in background so user can proceed immediately
    if (typeof window !== 'undefined' && navigator.onLine) {
      setDoc(doc(db, 'users', userCredential.user.uid), {
        email,
        name,
        phone,
        createdAt: new Date(),
      }).catch((error: any) => {
        console.warn('Error saving user profile to Firestore (non-blocking):', error.message);
        // Don't re-throw; user is already signed up successfully
      });
    }
  };

  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    // Always show Google account chooser, even if already signed in
    provider.setCustomParameters({
      prompt: 'select_account',
    });

    const result = await signInWithPopup(auth, provider);
    
    // Save user data to Firestore if new user (best-effort, don't fail sign-in if offline)
    try {
      if (typeof window !== 'undefined' && navigator.onLine) {
        const userRef = doc(db, 'users', result.user.uid);
        const userDoc = await getDoc(userRef);
        if (!userDoc.exists()) {
          await setDoc(userRef, {
            email: result.user.email,
            name: result.user.displayName || '',
            phone: result.user.phoneNumber || '',
            createdAt: new Date(),
          });
        }
      }
    } catch (error: any) {
      console.warn('Error syncing Google user to Firestore:', error.message);
      // Don't re-throw; auth is already successful
    }
  };

  const signInWithPhone = async (phoneNumber: string): Promise<{ verificationId: string } | null> => {
    if (typeof window === 'undefined') return null;

    try {
      // Clear previous verifier if exists
      if (recaptchaVerifier) {
        recaptchaVerifier.clear();
      }

      // Initialize reCAPTCHA
      const verifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
        size: 'invisible',
        callback: () => {},
      });

      setRecaptchaVerifier(verifier);
      const result = await signInWithPhoneNumber(auth, phoneNumber, verifier);
      setConfirmationResult(result);
      return { verificationId: result.verificationId };
    } catch (error: any) {
      if (recaptchaVerifier) {
        recaptchaVerifier.clear();
      }
      throw error;
    }
  };

  const verifyPhoneCode = async (code: string) => {
    if (!confirmationResult) {
      throw new Error('No verification session found. Please request a new code.');
    }
    await confirmationResult.confirm(code);
    setConfirmationResult(null);
    if (recaptchaVerifier) {
      recaptchaVerifier.clear();
      setRecaptchaVerifier(null);
    }
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
    setConfirmationResult(null);
    if (recaptchaVerifier) {
      recaptchaVerifier.clear();
      setRecaptchaVerifier(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signIn,
        signUp,
        signInWithGoogle,
        signInWithPhone,
        verifyPhoneCode,
        signOut,
      }}
    >
      {children}
      <div id="recaptcha-container"></div>
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

