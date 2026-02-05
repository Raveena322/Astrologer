"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Loader } from "lucide-react";

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      setIsRedirecting(true);
      router.push("/login");
    }
  }, [user, loading, router]);

  // If we have a user, show content immediately (even if loading is true, it might be a re-check)
  if (user) {
    return <>{children}</>;
  }

  // Only show loading if we're actually checking auth (first time) or redirecting
  if (loading || isRedirecting) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-vedic-50 via-amber-50 to-yellow-50">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin mx-auto text-vedic-600 mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // If not loading and no user, return null (will redirect)
  return null;
}




