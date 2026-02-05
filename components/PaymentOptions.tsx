"use client";

import { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import { 
  CreditCard, 
  Smartphone, 
  QrCode, 
  IndianRupee, 
  Copy, 
  Check, 
  Wallet,
  Building2,
  Shield,
  Lock,
  CheckCircle2,
  Loader,
  ArrowRight,
  Sparkles
} from "lucide-react";
import RazorpayButton from "@/components/RazorpayButton";
import StripePayment from "@/components/StripePayment";

interface PaymentOptionsProps {
  amount: number;
  orderId?: string;
  onPaymentSuccess?: () => void;
  userId?: string;
  bookingId?: string;
  questionId?: string;
}

const razorpayEnabled = !!process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID && !!process.env.RAZORPAY_KEY_SECRET;

const basePaymentMethods = [
  razorpayEnabled && {
    id: "razorpay",
    name: "Card / UPI / Wallet",
    icon: CreditCard,
    description: "Offer your seva through secure online payment",
    color: "from-blue-500 to-blue-600",
    popular: true,
  },
  {
    id: "stripe",
    name: "Stripe Card",
    icon: CreditCard,
    description: "International Cards (Limited in India)",
    color: "from-indigo-500 to-indigo-600",
    popular: false,
    restricted: true, // Stripe is invite-only in India
  },
  {
    id: "cash",
    name: "Cash / Offline Seva",
    icon: Wallet,
    description: "Give dakshina in person at the time of ritual",
    color: "from-emerald-500 to-emerald-600",
    popular: false,
  },
  {
    id: "qr",
    name: "QR Code",
    icon: QrCode,
    description: "Scan & Pay with UPI",
    color: "from-green-500 to-green-600",
    popular: false,
  },
  {
    id: "phone",
    name: "Phone Payment",
    icon: Smartphone,
    description: "Pay via Phone Number",
    color: "from-purple-500 to-purple-600",
    popular: false,
  },
];

// Filter out any false entries (e.g. Razorpay when not configured)
const paymentMethods = basePaymentMethods.filter(Boolean) as {
  id: string;
  name: string;
  icon: any;
  description: string;
  color: string;
  popular?: boolean;
  restricted?: boolean;
}[];

const upiApps = [
  { name: "Google Pay", icon: "💳", color: "bg-blue-50 border-blue-200" },
  { name: "PhonePe", icon: "📱", color: "bg-purple-50 border-purple-200" },
  { name: "Paytm", icon: "💸", color: "bg-blue-50 border-blue-200" },
  { name: "BHIM UPI", icon: "🏦", color: "bg-green-50 border-green-200" },
];

export default function PaymentOptions({
  amount,
  orderId,
  onPaymentSuccess,
  userId,
  bookingId,
  questionId,
}: PaymentOptionsProps) {
  type PaymentMethod = "razorpay" | "stripe" | "qr" | "phone" | "cash";

  // Default to Razorpay if available, otherwise cash
  const defaultMethod: PaymentMethod = razorpayEnabled ? "razorpay" : "cash";

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(defaultMethod);
  const [qrCodeData, setQrCodeData] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [copied, setCopied] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<"idle" | "processing" | "success">("idle");

  // Generate QR code data (UPI payment link)
  const generateQRCode = () => {
    const upiId = "vedicrituals@paytm"; // Replace with actual UPI ID
    const qrData = `upi://pay?pa=${upiId}&am=${amount}&cu=INR&tn=Payment for Vedic Rituals`;
    setQrCodeData(qrData);
  };

  useEffect(() => {
    if (paymentMethod === "qr" && !qrCodeData) {
      generateQRCode();
    }
  }, [paymentMethod]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePhonePayment = async () => {
    if (!phoneNumber) return;
    
    setPaymentStatus("processing");
    // Generate payment link for phone number
    try {
      // In production, call API to generate Razorpay payment link
      const paymentLink = `https://pay.razorpay.com/?amount=${amount * 100}&currency=INR&phone=${phoneNumber}`;
      window.open(paymentLink, "_blank");
      setPaymentStatus("idle");
    } catch (error) {
      setPaymentStatus("idle");
    }
  };

  const handlePaymentSuccess = () => {
    setPaymentStatus("success");
    setTimeout(() => {
      onPaymentSuccess?.();
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Payment Amount Summary */}
      <div className="card bg-gradient-to-br from-vedic-500 to-vedic-600 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-vedic-100 text-sm mb-1">Total Amount</p>
            <h2 className="text-4xl font-bold flex items-center">
              <IndianRupee className="w-8 h-8 mr-1" />
              {amount.toLocaleString()}
            </h2>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg">
              <Shield className="w-5 h-5" />
              <span className="text-sm font-medium">Secure Payment</span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Method Selection */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-2xl font-bold text-vedic-800 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-vedic-600" />
            Choose Payment Method
          </h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {paymentMethods.map((method) => {
            const Icon = method.icon;
            const isSelected = paymentMethod === method.id;
            
            return (
              <button
                key={method.id}
                onClick={() => {
                  setPaymentMethod(method.id as any);
                  if (method.id === "qr") {
                    generateQRCode();
                  }
                }}
                className={`relative p-6 border-2 rounded-xl transition-all transform hover:scale-105 ${
                  isSelected
                    ? "border-vedic-500 bg-gradient-to-br from-vedic-50 to-amber-50 shadow-lg"
                    : "border-gray-200 bg-white hover:border-vedic-300 hover:shadow-md"
                }`}
              >
                {method.popular && (
                  <span className="absolute -top-2 -right-2 bg-vedic-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                    Popular
                  </span>
                )}
                <div className="flex flex-col items-center text-center">
                  <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${method.color} flex items-center justify-center mb-3 shadow-md`}>
                    <Icon className="w-8 h-8 text-white" />
                  </div>
                  <div className="font-bold text-lg mb-1 text-vedic-800">{method.name}</div>
                  <div className="text-xs text-gray-600">{method.description}</div>
                  {(method as any).recommended && (
                    <div className="mt-2 text-xs font-semibold text-green-600">
                      ✓ Recommended for India
                    </div>
                  )}
                  {isSelected && (
                    <div className="mt-3 flex items-center gap-1 text-vedic-600 text-sm font-medium">
                      <CheckCircle2 className="w-4 h-4" />
                      Selected
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stripe Payment */}
      {paymentMethod === "stripe" && (
        <div className="card border-2 border-indigo-200">
          {/* Important Notice for Indian Users */}
          <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h5 className="text-sm font-semibold text-yellow-800 mb-1">
                  Stripe Availability in India
                </h5>
                <p className="text-sm text-yellow-700">
                  <strong>Important:</strong> Stripe in India is currently <strong>invite-only</strong> and not available to all businesses. 
                  For Indian users, we strongly recommend using <strong>Razorpay</strong> (Card/UPI/Wallet) or <strong>QR Code</strong> payment methods 
                  which are fully supported and widely accepted across India.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-lg flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-white" />
            </div>
            <div>
              <h4 className="font-bold text-lg text-vedic-800">Stripe Card Payment</h4>
              <p className="text-sm text-gray-600">International card payments (Limited availability in India)</p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl mb-6 border border-indigo-200">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600 mb-1">Amount to Pay</p>
                <p className="text-3xl font-bold text-indigo-700 flex items-center">
                  <IndianRupee className="w-7 h-7 mr-1" />
                  {amount.toLocaleString()}
                </p>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-2 text-green-600 mb-1">
                  <Lock className="w-4 h-4" />
                  <span className="text-xs font-medium">SSL Encrypted</span>
                </div>
                <div className="text-xs text-gray-500">Powered by Stripe</div>
              </div>
            </div>
          </div>

          {process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ? (
            <StripePayment
              amount={amount}
              userId={userId}
              bookingId={bookingId}
              questionId={questionId}
              onSuccess={handlePaymentSuccess}
              onError={(err) => {
                alert(err);
              }}
            />
          ) : (
            <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <p className="text-gray-600 mb-4">
                Stripe is not configured. For Indian users, please use Razorpay or QR Code payment methods.
              </p>
              <button
                onClick={() => setPaymentMethod("razorpay")}
                className="btn-primary"
              >
                Switch to Razorpay (Recommended)
              </button>
            </div>
          )}

          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg mb-4">
            <p className="text-sm text-blue-800">
              <strong>💡 Tip:</strong> If Stripe is not available for your account, use <strong>Razorpay</strong> above 
              which supports all Indian payment methods including UPI, cards, and wallets.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-600">
            <div className="flex -space-x-2">
              <div className="w-6 h-6 rounded-full bg-blue-500 border-2 border-white flex items-center justify-center text-white text-xs font-bold">
                V
              </div>
              <div className="w-6 h-6 rounded-full bg-red-500 border-2 border-white flex items-center justify-center text-white text-xs font-bold">
                M
              </div>
              <div className="w-6 h-6 rounded-full bg-blue-600 border-2 border-white flex items-center justify-center text-white text-xs font-bold">
                A
              </div>
            </div>
            <span>Accepted: Visa, Mastercard, Amex (if Stripe account is available)</span>
          </div>

          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>💡 Tip:</strong> If Stripe is not available for your account, use <strong>Razorpay</strong> above 
              which supports all Indian payment methods including UPI, cards, and wallets.
            </p>
          </div>
        </div>
      )}

      {/* Razorpay Payment */}
      {paymentMethod === "razorpay" && (
        <div className="card border-2 border-vedic-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-white" />
            </div>
            <div>
              <h4 className="font-bold text-lg text-vedic-800">Card, UPI & Wallet Payment</h4>
              <p className="text-sm text-gray-600">Pay securely with Razorpay</p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-vedic-50 to-amber-50 p-6 rounded-xl mb-6 border border-vedic-200">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600 mb-1">Amount to Pay</p>
                <p className="text-3xl font-bold text-vedic-700 flex items-center">
                  <IndianRupee className="w-7 h-7 mr-1" />
                  {amount.toLocaleString()}
                </p>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-2 text-green-600 mb-1">
                  <Lock className="w-4 h-4" />
                  <span className="text-xs font-medium">SSL Encrypted</span>
                </div>
                <div className="text-xs text-gray-500">100% Secure</div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <RazorpayButton
              amount={amount}
              orderId={orderId}
              userId={userId}
              bookingId={bookingId}
              questionId={questionId}
              onSuccess={handlePaymentSuccess}
              onError={(err) => {
                console.error("Razorpay error:", err);
              }}
            />

            <div className="flex items-center gap-2 text-sm text-gray-600">
              <div className="flex -space-x-2">
                <div className="w-6 h-6 rounded-full bg-blue-500 border-2 border-white flex items-center justify-center text-white text-xs font-bold">
                  V
                </div>
                <div className="w-6 h-6 rounded-full bg-red-500 border-2 border-white flex items-center justify-center text-white text-xs font-bold">
                  M
                </div>
                <div className="w-6 h-6 rounded-full bg-blue-600 border-2 border-white flex items-center justify-center text-white text-xs font-bold">
                  M
                </div>
              </div>
              <span>Accepted: Visa, Mastercard, RuPay, UPI, Wallets</span>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Payment */}
      {paymentMethod === "qr" && qrCodeData && (
        <div className="card border-2 border-green-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center">
              <QrCode className="w-6 h-6 text-white" />
            </div>
            <div>
              <h4 className="font-bold text-lg text-vedic-800">Scan QR Code to Pay</h4>
              <p className="text-sm text-gray-600">Use any UPI app to scan</p>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-6">
            {/* QR Code */}
            <div className="flex-1">
              <div className="bg-white p-8 rounded-xl border-2 border-gray-200 flex items-center justify-center mb-4">
                <QRCodeSVG value={qrCodeData} size={280} level="H" />
              </div>
              
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-4 rounded-lg border border-green-200">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-gray-700 font-medium">Amount:</span>
                  <span className="text-2xl font-bold text-green-600 flex items-center">
                    <IndianRupee className="w-6 h-6" />
                    {amount.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* UPI Apps & Instructions */}
            <div className="flex-1 space-y-4">
              <div>
                <p className="text-sm font-semibold text-gray-700 mb-3">Scan with any UPI app:</p>
                <div className="grid grid-cols-2 gap-3">
                  {upiApps.map((app, idx) => (
                    <div
                      key={idx}
                      className={`${app.color} border-2 p-3 rounded-lg flex items-center gap-2 hover:shadow-md transition-shadow`}
                    >
                      <span className="text-2xl">{app.icon}</span>
                      <span className="text-sm font-medium text-gray-800">{app.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm font-semibold text-blue-800 mb-2 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  How to Pay:
                </p>
                <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
                  <li>Open any UPI app on your phone</li>
                  <li>Tap on "Scan QR Code"</li>
                  <li>Point camera at this QR code</li>
                  <li>Enter UPI PIN to complete payment</li>
                </ol>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={qrCodeData}
                  readOnly
                  className="input-field flex-1 text-sm bg-gray-50"
                />
                <button
                  onClick={() => copyToClipboard(qrCodeData)}
                  className="btn-secondary px-4 py-3 flex items-center gap-2"
                >
                  {copied ? (
                    <>
                      <Check className="w-5 h-5" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-5 h-5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Phone Number Payment */}
      {paymentMethod === "phone" && (
        <div className="card border-2 border-purple-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-purple-600 rounded-lg flex items-center justify-center">
              <Smartphone className="w-6 h-6 text-white" />
            </div>
            <div>
              <h4 className="font-bold text-lg text-vedic-800">Pay via Phone Number</h4>
              <p className="text-sm text-gray-600">Get payment link on your phone</p>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Enter Your Phone Number *
              </label>
              <div className="relative">
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="input-field pl-12"
                  placeholder="+91 98765 43210"
                />
                <Smartphone className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              </div>
            </div>

            <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-xl border border-purple-200">
              <div className="flex justify-between items-center mb-4">
                <span className="text-gray-700 font-semibold">Payment Amount:</span>
                <span className="text-3xl font-bold text-purple-600 flex items-center">
                  <IndianRupee className="w-7 h-7" />
                  {amount.toLocaleString()}
                </span>
              </div>
            </div>

            <button
              onClick={handlePhonePayment}
              disabled={!phoneNumber || paymentStatus === "processing"}
              className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {paymentStatus === "processing" ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  <span>Generating Link...</span>
                </>
              ) : (
                <>
                  <span>Generate Payment Link</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <p className="text-sm text-amber-800 flex items-start gap-2">
                <span className="text-lg">💡</span>
                <span>
                  A secure payment link will be sent to your phone number. You can pay via UPI, card, or wallet through the link.
                </span>
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Cash / Offline Seva */}
      {paymentMethod === "cash" && (
        <div className="card border-2 border-emerald-200">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-lg flex items-center justify-center">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <div>
              <h4 className="font-bold text-lg text-vedic-800">Cash / Offline Seva</h4>
              <p className="text-sm text-gray-600">
                Offer dakshina in person at the time of puja / consultation
              </p>
            </div>
          </div>

          <div className="bg-gradient-to-r from-emerald-50 to-emerald-100 p-6 rounded-xl border border-emerald-200 mb-6">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600 mb-1">Suggested Dakshina</p>
                <p className="text-3xl font-bold text-emerald-700 flex items-center">
                  <IndianRupee className="w-7 h-7 mr-1" />
                  {amount.toLocaleString()}
                </p>
              </div>
              <div className="text-right text-sm text-gray-600 max-w-xs">
                This amount helps support the time, preparation, and spiritual seva of the Shastri.
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              setPaymentStatus("success");
              onPaymentSuccess?.();
            }}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>Confirm Booking (Pay in Cash at Seva)</span>
          </button>

          <p className="mt-3 text-sm text-gray-600">
            You can offer dakshina directly at the time of the ritual / consultation. No online payment is required now.
          </p>
        </div>
      )}

      {/* Payment Security Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
              <Lock className="w-5 h-5 text-white" />
            </div>
            <h5 className="font-bold text-blue-800">SSL Encrypted</h5>
          </div>
          <p className="text-sm text-blue-700">All transactions are secured with 256-bit SSL encryption</p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 border border-green-200 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <h5 className="font-bold text-green-800">PCI Compliant</h5>
          </div>
          <p className="text-sm text-green-700">We follow PCI DSS standards for secure payment processing</p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 border border-purple-200 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5 text-white" />
            </div>
            <h5 className="font-bold text-purple-800">Money Back</h5>
          </div>
          <p className="text-sm text-purple-700">100% refund if service is not delivered as promised</p>
        </div>
      </div>

      {/* Success State */}
      {paymentStatus === "success" && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md mx-4 text-center animate-scale-in">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-12 h-12 text-green-600" />
            </div>
            <h3 className="text-2xl font-bold text-gray-800 mb-2">Payment Successful!</h3>
            <p className="text-gray-600 mb-4">Your booking has been confirmed</p>
            <div className="w-12 h-1 bg-vedic-500 rounded-full mx-auto"></div>
          </div>
        </div>
      )}
    </div>
  );
}
