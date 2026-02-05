"use client";

import { useState } from "react";
import Script from "next/script";
import { Loader, ArrowRight } from "lucide-react";
import { useToastContext } from "@/components/ToastProvider";

interface RazorpayButtonProps {
  amount: number;
  orderId?: string;
  onSuccess: (paymentId: string, orderId: string, signature: string) => void;
  onError: (error: string) => void;
  description?: string;
  userId?: string;
  bookingId?: string;
  questionId?: string;
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function RazorpayButton({
  amount,
  orderId,
  onSuccess,
  onError,
  description = "Payment for Vedic Rituals",
  userId,
  bookingId,
  questionId,
}: RazorpayButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);
  const toast = useToastContext();

  const handlePayment = async () => {
    if (!razorpayLoaded) {
      onError("Razorpay SDK not loaded");
      return;
    }

    setIsLoading(true);

    try {
      // Create order if not provided
      let finalOrderId = orderId;
      if (!finalOrderId) {
        const response = await fetch("/api/payments/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amount,
            currency: "INR",
            receipt: `receipt_${Date.now()}`,
            notes: {
              userId,
              bookingId,
              questionId,
            },
          }),
        });

        // Safely parse JSON and handle HTML/error responses
        const contentType = response.headers.get("content-type") || "";
        if (!contentType.includes("application/json")) {
          const text = await response.text();
          const errorMsg =
            "Payment service returned an unexpected response. Please try again in a moment.";
          console.error("Unexpected create-order response:", text);
          toast.error(errorMsg);
          throw new Error(errorMsg);
        }

        const data = await response.json();
        if (!data.success) {
          const errorMsg = data.error || "Failed to create order";
          toast.error(errorMsg);
          throw new Error(errorMsg);
        }
        finalOrderId = data.data?.orderId || data.orderId;
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: amount * 100, // Convert to paise
        currency: "INR",
        name: "Vedic Rituals",
        description,
        order_id: finalOrderId,
        handler: async function (response: any) {
          try {
            // Verify payment
            const verifyResponse = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                userId,
                bookingId,
                questionId,
                amount,
              }),
            });

            const verifyData = await verifyResponse.json();
            if (verifyData.success) {
              toast.success("Payment verified successfully!");
              onSuccess(
                response.razorpay_payment_id,
                response.razorpay_order_id,
                response.razorpay_signature
              );
            } else {
              const errorMsg = verifyData.error || "Payment verification failed";
              toast.error(errorMsg);
              onError(errorMsg);
            }
          } catch (error: any) {
            const errorMsg = error.message || "Payment verification failed";
            toast.error(errorMsg);
            onError(errorMsg);
          } finally {
            setIsLoading(false);
          }
        },
        prefill: {
          name: "",
          email: "",
          contact: "",
        },
        theme: {
          color: "#f97316",
        },
        modal: {
          ondismiss: function () {
            setIsLoading(false);
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.open();
    } catch (error: any) {
      const errorMsg = error.message || "Failed to initiate payment";
      toast.error(errorMsg);
      onError(errorMsg);
      setIsLoading(false);
    }
  };

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        onLoad={() => setRazorpayLoaded(true)}
        onError={() => onError("Failed to load Razorpay SDK")}
      />
      <button
        onClick={handlePayment}
        disabled={isLoading || !razorpayLoaded}
        className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-lg py-4"
      >
        {isLoading ? (
          <>
            <Loader className="w-5 h-5 animate-spin" />
            <span>Processing...</span>
          </>
        ) : (
          <>
            <span>Pay ₹{amount.toLocaleString()}</span>
            <ArrowRight className="w-5 h-5" />
          </>
        )}
      </button>
    </>
  );
}




