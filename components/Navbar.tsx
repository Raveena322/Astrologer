"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Menu, X, User, LogOut, Shield } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/config";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const { user, signOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    async function checkAdmin() {
      if (!user) {
        setIsAdmin(false);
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
        // User is admin by email - set immediately
        setIsAdmin(true);
        return;
      }

      // If not admin by email, check Firestore in background (non-blocking)
      try {
        const userDoc = await Promise.race([
          getDoc(doc(db, 'users', user.uid)),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 1500)) // 1.5 second timeout
        ]) as any;
        
        const userData = userDoc?.data?.() || userDoc;
        const isAdminUser = 
          userData?.role === 'admin' || 
          userData?.role === 'shastri';
        
        setIsAdmin(isAdminUser);
      } catch (error) {
        // Firestore check failed or timed out - user is not admin by email, so false
        setIsAdmin(false);
      }
    }

    checkAdmin();
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center space-x-2">
            <span className="text-2xl">🕉️</span>
            <span className="text-xl font-bold text-vedic-700 font-serif">Vedic Rituals</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            <Link href="/" className="text-gray-700 hover:text-vedic-600 font-medium">
              Home
            </Link>
            <Link href="/services" className="text-gray-700 hover:text-vedic-600 font-medium">
              Services
            </Link>
            <Link href="/booking" className="text-gray-700 hover:text-vedic-600 font-medium">
              Book Pooja
            </Link>
            <Link href="/ask-question" className="text-gray-700 hover:text-vedic-600 font-medium">
              Ask Question
            </Link>
            <Link href="/trust" className="text-gray-700 hover:text-vedic-600 font-medium">
              Trust & Security
            </Link>
            {user ? (
              <>
                {isAdmin ? (
                  <Link href="/admin" className="flex items-center space-x-1 text-vedic-600 hover:text-vedic-700 font-medium">
                    <Shield className="w-5 h-5" />
                    <span>Admin Portal</span>
                  </Link>
                ) : (
                  <Link href="/dashboard" className="flex items-center space-x-1 text-vedic-600 hover:text-vedic-700 font-medium">
                    <User className="w-5 h-5" />
                    <span>My Dashboard</span>
                  </Link>
                )}
                <button
                  onClick={handleSignOut}
                  className="flex items-center space-x-1 text-gray-700 hover:text-red-600 font-medium"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <Link href="/login" className="btn-primary text-sm px-4 py-2">
                Sign In
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden text-gray-700 hover:text-vedic-600"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-t">
          <div className="px-4 pt-2 pb-3 space-y-1">
            <Link
              href="/"
              className="block px-3 py-2 text-gray-700 hover:text-vedic-600 hover:bg-vedic-50 rounded-md"
              onClick={() => setIsOpen(false)}
            >
              Home
            </Link>
            <Link
              href="/services"
              className="block px-3 py-2 text-gray-700 hover:text-vedic-600 hover:bg-vedic-50 rounded-md"
              onClick={() => setIsOpen(false)}
            >
              Services
            </Link>
            <Link
              href="/booking"
              className="block px-3 py-2 text-gray-700 hover:text-vedic-600 hover:bg-vedic-50 rounded-md"
              onClick={() => setIsOpen(false)}
            >
              Book Pooja
            </Link>
            <Link
              href="/ask-question"
              className="block px-3 py-2 text-gray-700 hover:text-vedic-600 hover:bg-vedic-50 rounded-md"
              onClick={() => setIsOpen(false)}
            >
              Ask Question
            </Link>
            <Link
              href="/trust"
              className="block px-3 py-2 text-gray-700 hover:text-vedic-600 hover:bg-vedic-50 rounded-md"
              onClick={() => setIsOpen(false)}
            >
              Trust & Security
            </Link>
            {user ? (
              <>
                {isAdmin ? (
                  <Link
                    href="/admin"
                    className="block px-3 py-2 text-vedic-600 hover:bg-vedic-50 rounded-md font-medium"
                    onClick={() => setIsOpen(false)}
                  >
                    Admin Portal
                  </Link>
                ) : (
                  <Link
                    href="/dashboard"
                    className="block px-3 py-2 text-vedic-600 hover:bg-vedic-50 rounded-md font-medium"
                    onClick={() => setIsOpen(false)}
                  >
                    My Dashboard
                  </Link>
                )}
                <button
                  onClick={() => {
                    handleSignOut();
                    setIsOpen(false);
                  }}
                  className="block w-full text-left px-3 py-2 text-red-600 hover:bg-red-50 rounded-md font-medium"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                href="/login"
                className="block px-3 py-2 text-vedic-600 hover:bg-vedic-50 rounded-md font-medium"
                onClick={() => setIsOpen(false)}
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

