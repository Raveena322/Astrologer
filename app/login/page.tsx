"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useToastContext } from "@/components/ToastProvider";
import { Mail, Lock, Phone, Loader, XCircle } from "lucide-react";

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [phoneAuth, setPhoneAuth] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [verificationId, setVerificationId] = useState<string | null>(null);

  const { signIn, signUp, signInWithGoogle, signInWithPhone, verifyPhoneCode } = useAuth();
  const router = useRouter();
  const toast = useToastContext();

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isLogin) {
        if (!email || !password) {
          throw new Error("Email and password are required");
        }
        await signIn(email, password);
        // Show success and redirect immediately - don't wait for Firestore sync
        toast.success("Signed in successfully!");
        // Use replace to avoid back button issues
        router.replace("/dashboard");
      } else {
        if (!name || !phone) {
          throw new Error("Name and phone are required");
        }
        if (!email || !password) {
          throw new Error("Email and password are required");
        }
        if (password.length < 6) {
          throw new Error("Password must be at least 6 characters");
        }
        await signUp(email, password, name, phone);
        // Show success and redirect immediately - Firestore save happens in background
        toast.success("Account created successfully!");
        // Use replace to avoid back button issues
        router.replace("/dashboard");
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      let errorMessage = "Authentication failed";
      
      // Handle specific Firebase errors
      // Note: Firebase v9+ uses "auth/invalid-credential" for both wrong password and user not found
      if (err.code === "auth/invalid-credential") {
        if (isLogin) {
          errorMessage = "Invalid email or password. Please check your credentials or sign up if you don't have an account.";
        } else {
          errorMessage = "Invalid credentials. Please check your email and password.";
        }
      } else if (err.code === "auth/user-not-found") {
        errorMessage = "No account found with this email. Please sign up to create an account.";
      } else if (err.code === "auth/wrong-password") {
        errorMessage = "Incorrect password. Please try again or use 'Forgot Password' to reset it.";
      } else if (err.code === "auth/email-already-in-use") {
        errorMessage = "An account with this email already exists. Please sign in instead.";
      } else if (err.code === "auth/weak-password") {
        errorMessage = "Password is too weak. Please use a stronger password (at least 6 characters).";
      } else if (err.code === "auth/invalid-email") {
        errorMessage = "Invalid email address. Please check and try again.";
      } else if (err.code === "auth/network-request-failed") {
        errorMessage = "Network error. Please check your internet connection and try again.";
      } else if (err.code === "auth/too-many-requests") {
        errorMessage = "Too many failed attempts. Please try again later or reset your password.";
      } else if (err.code === "auth/user-disabled") {
        errorMessage = "This account has been disabled. Please contact support.";
      } else if (err.code === "auth/operation-not-allowed") {
        errorMessage = "Email/password sign-in is not enabled. Please contact support.";
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setLoading(true);
    try {
      await signInWithGoogle();
      toast.success("Signed in with Google successfully!");
      router.push("/dashboard");
    } catch (err: any) {
      console.error("Google sign-in error:", err);
      let errorMessage = "Google sign-in failed";
      
      if (err.code === "auth/popup-closed-by-user") {
        errorMessage = "Sign-in popup was closed. Please try again.";
      } else if (err.code === "auth/popup-blocked") {
        errorMessage = "Popup was blocked. Please allow popups and try again.";
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (!phoneNumber) {
        throw new Error("Phone number is required");
      }
      const result = await signInWithPhone(phoneNumber);
      if (result?.verificationId) {
        setVerificationId(result.verificationId);
        toast.success("Verification code sent! Check your phone.");
      }
    } catch (err: any) {
      console.error("Phone auth error:", err);
      let errorMessage = "Phone authentication failed";
      
      if (err.code === "auth/invalid-phone-number") {
        errorMessage = "Invalid phone number. Please check and try again.";
      } else if (err.code === "auth/too-many-requests") {
        errorMessage = "Too many requests. Please try again later.";
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      toast.error(errorMessage);
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verificationId) {
      setError("Please request a verification code first");
      return;
    }

    if (!verificationCode || verificationCode.length !== 6) {
      setError("Please enter a valid 6-digit verification code");
      return;
    }

    setError("");
    setLoading(true);

    try {
      await verifyPhoneCode(verificationCode);
      toast.success("Phone verified successfully!");
      router.push("/dashboard");
    } catch (err: any) {
      console.error("Verification error:", err);
      let errorMessage = "Verification failed";
      
      if (err.code === "auth/invalid-verification-code") {
        errorMessage = "Invalid verification code. Please try again.";
      } else if (err.code === "auth/code-expired") {
        errorMessage = "Verification code expired. Please request a new one.";
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-vedic-50 to-amber-50 py-12">
      <div className="max-w-md w-full">
        <div className="card">
          <div className="text-center mb-8">
            <div className="text-5xl mb-4">🕉️</div>
            <h1 className="text-3xl font-bold mb-2 font-serif text-vedic-800">
              {isLogin ? "Welcome Back" : "Create Account"}
            </h1>
            <p className="text-gray-600">
              {isLogin
                ? "Sign in to continue to your dashboard"
                : "Join us for authentic Vedic guidance"}
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border-2 border-red-300 text-red-800 px-4 py-3 rounded-lg mb-4">
              <div className="flex items-start gap-2">
                <XCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold">Error</p>
                  <p className="text-sm">{error}</p>
                </div>
              </div>
            </div>
          )}

          {!phoneAuth ? (
            <>
              {/* Email/Password Form */}
              <form onSubmit={handleEmailAuth} className="space-y-4">
                {!isLogin && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required={!isLogin}
                        className="input-field"
                        placeholder="Enter your name"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Phone Number *
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required={!isLogin}
                        className="input-field"
                        placeholder="+91 98765 43210"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    <Mail className="w-4 h-4 inline mr-1" />
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="input-field"
                    placeholder="your.email@example.com"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      <Lock className="w-4 h-4 inline mr-1" />
                      Password *
                    </label>
                    {isLogin && (
                      <button
                        type="button"
                        onClick={() => {
                          toast.error("Password reset feature coming soon. Please contact support if you forgot your password.");
                        }}
                        className="text-sm text-vedic-600 hover:text-vedic-700"
                      >
                        Forgot Password?
                      </button>
                    )}
                  </div>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="input-field"
                    placeholder="Enter your password"
                    minLength={6}
                  />
                  {!isLogin && (
                    <p className="text-xs text-gray-500 mt-1">Password must be at least 6 characters</p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <Loader className="w-5 h-5 animate-spin mr-2" />
                      {isLogin ? "Signing in..." : "Creating account..."}
                    </span>
                  ) : (
                    isLogin ? "Sign In" : "Create Account"
                  )}
                </button>
              </form>

              <div className="my-6 flex items-center">
                <div className="flex-1 border-t border-gray-300"></div>
                <span className="px-4 text-sm text-gray-500">OR</span>
                <div className="flex-1 border-t border-gray-300"></div>
              </div>

              {/* Google Sign In */}
              <button
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full flex items-center justify-center gap-3 px-6 py-3 border-2 border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span className="font-medium">Continue with Google</span>
              </button>

              {/* Phone Sign In */}
              <button
                onClick={() => setPhoneAuth(true)}
                disabled={loading}
                className="w-full mt-4 flex items-center justify-center gap-3 px-6 py-3 border-2 border-vedic-500 text-vedic-600 rounded-lg hover:bg-vedic-50 transition-colors disabled:opacity-50"
              >
                <Phone className="w-5 h-5" />
                <span className="font-medium">Continue with Phone</span>
              </button>
            </>
          ) : (
            <>
              {/* Phone Authentication */}
              {!verificationId ? (
                <form onSubmit={handlePhoneSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Phone className="w-4 h-4 inline mr-1" />
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      required
                      className="input-field"
                      placeholder="+91 98765 43210"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary w-full disabled:opacity-50"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center">
                        <Loader className="w-5 h-5 animate-spin mr-2" />
                        Sending code...
                      </span>
                    ) : (
                      "Send Verification Code"
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPhoneAuth(false);
                      setPhoneNumber("");
                    }}
                    className="w-full text-vedic-600 hover:text-vedic-700"
                  >
                    Back to email login
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyCode} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Verification Code *
                    </label>
                    <input
                      type="text"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value)}
                      required
                      className="input-field"
                      placeholder="Enter 6-digit code"
                      maxLength={6}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary w-full disabled:opacity-50"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center">
                        <Loader className="w-5 h-5 animate-spin mr-2" />
                        Verifying...
                      </span>
                    ) : (
                      "Verify Code"
                    )}
                  </button>
                </form>
              )}
            </>
          )}

          <div className="mt-6 text-center">
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setError("");
              }}
              className="text-vedic-600 hover:text-vedic-700 font-medium"
            >
              {isLogin
                ? "Don't have an account? Sign up"
                : "Already have an account? Sign in"}
            </button>
            {isLogin && (
              <p className="text-xs text-gray-500 mt-2">
                Having trouble signing in? Make sure you're using the correct email and password, or sign up to create a new account.
              </p>
            )}
          </div>

          <div className="mt-4 text-center">
            <Link href="/" className="text-gray-600 hover:text-gray-800">
              ← Back to home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

