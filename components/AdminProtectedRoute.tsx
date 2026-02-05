"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Loader, ShieldOff } from "lucide-react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/config";

export default function AdminProtectedRoute({ children }: { children: React.ReactNode }) {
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
        // User is admin by email - allow access immediately
        setIsAdmin(true);
        setIsChecking(false);
        return;
      }

      // If not admin by email, check Firestore (with timeout to avoid long waits)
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
        } else {
          // Not an admin, redirect to dashboard
          router.push("/dashboard");
        }
      } catch (error) {
        // Firestore check failed or timed out - user is not admin
        console.warn("Firestore admin check failed:", error);
        router.push("/dashboard");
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

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-vedic-50 via-amber-50 to-yellow-50">
        <div className="text-center max-w-md mx-auto p-8">
          <ShieldOff className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">Access Denied</h2>
          <p className="text-gray-600 mb-4">You don't have permission to access the admin portal.</p>
          <button
            onClick={() => router.push("/dashboard")}
            className="btn-primary"
          >
            Go to My Dashboard
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

