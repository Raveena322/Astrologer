"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Loader, Shield } from "lucide-react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/config";

export default function UserProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [isChecking, setIsChecking] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    async function checkAdmin() {
      if (loading) return;
      
      if (!user) {
        router.push("/login");
        return;
      }

      // Fast check: Check email first (instant, no network call)
      const ADMIN_EMAIL = 'misskhicher@gmail.com';
      const adminEmails = process.env.NEXT_PUBLIC_ADMIN_EMAILS?.split(',').map(e => e.trim()) || [];
      const isEmailAdmin = user.email && (
        user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase() ||
        adminEmails.includes(user.email.toLowerCase())
      );

      if (isEmailAdmin) {
        // Admin trying to access user dashboard - redirect immediately
        setIsAdmin(true);
        router.push("/admin");
        setIsChecking(false);
        return;
      }

      // If not admin by email, check Firestore in background (non-blocking)
      // But allow user to proceed if Firestore check is slow
      try {
        const userDoc = await Promise.race([
          getDoc(doc(db, 'users', user.uid)),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 2000)) // 2 second timeout
        ]) as any;
        
        const userData = userDoc?.data?.() || userDoc;
        const isAdminUser = 
          userData?.role === 'admin' || 
          userData?.role === 'shastri';

        if (isAdminUser) {
          setIsAdmin(true);
          router.push("/admin");
          return;
        }
      } catch (error) {
        // Firestore check failed or timed out - that's okay, user is not admin by email
        console.warn("Firestore admin check failed (non-critical):", error);
      } finally {
        setIsChecking(false);
      }
    }

    checkAdmin();
  }, [user, loading, router]);

  if (loading || isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-vedic-50 via-amber-50 to-yellow-50">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin mx-auto text-vedic-600 mb-4" />
          <p className="text-gray-600">Checking access...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect
  }

  if (isAdmin) {
    // Admin is being redirected, show loading
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-vedic-50 via-amber-50 to-yellow-50">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin mx-auto text-vedic-600 mb-4" />
          <p className="text-gray-600">Redirecting to Admin Portal...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

