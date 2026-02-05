"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Calendar, Clock, MapPin, Upload, IndianRupee, CheckCircle2, AlertCircle, Loader, Sparkles, Star } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import PaymentOptions from "@/components/PaymentOptions";
import { useToastContext } from "@/components/ToastProvider";
import CalendarSlotPicker from "@/components/CalendarSlotPicker";

const services = [
  { id: "havan", name: "Havan & Pooja", price: 2999, icon: "🔥", description: "Traditional fire rituals for purification and prosperity" },
  { id: "astrology", name: "Astrology Consultation", price: 999, icon: "🪐", description: "Comprehensive birth chart analysis" },
  { id: "career", name: "Career Guidance", price: 499, icon: "💼", description: "Discover your ideal career path" },
  { id: "marriage", name: "Marriage Matching", price: 1499, icon: "💍", description: "Kundli matching and compatibility analysis" },
  { id: "health", name: "Health Consultation", price: 499, icon: "🌿", description: "Health insights and remedies" },
  { id: "education", name: "Education Guidance", price: 499, icon: "📚", description: "Best educational path guidance" },
];

function BookingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const toast = useToastContext();
  const preselectedService = searchParams.get("service");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    serviceType: preselectedService || "",
    preferredDate: "",
    preferredTime: "",
    location: "",
    message: "",
    kundliFile: null as File | null,
  });
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<{ start: string; end: string } | null>(null);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const selectedService = services.find(s => s.id === formData.serviceType);

  // Pre-fill form when user data is available
  useEffect(() => {
    if (user && !authLoading) {
      setFormData(prev => ({
        ...prev,
        name: user.displayName || prev.name,
        email: user.email || prev.email,
        phone: user.phoneNumber || prev.phone,
      }));
    }
  }, [user, authLoading]);

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) errors.name = "Name is required";
    if (!formData.email.trim()) errors.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) errors.email = "Invalid email format";
    if (!formData.phone.trim()) errors.phone = "Phone number is required";
    else if (!/^[\d\s\+\-\(\)]{10,}$/.test(formData.phone.replace(/\s/g, ""))) errors.phone = "Invalid phone number";
    if (!formData.serviceType) errors.serviceType = "Please select a service";
    if (!formData.preferredDate) errors.preferredDate = "Date is required";
    if (!formData.preferredTime || !selectedTimeSlot) errors.preferredTime = "Time slot is required";
    if (!formData.message.trim()) errors.message = "Please describe your requirement";

    // Check if date is in the past
    if (formData.preferredDate) {
      const selectedDate = new Date(formData.preferredDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        errors.preferredDate = "Date cannot be in the past";
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (formErrors[name]) {
      setFormErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
    setError(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        setError("File size must be less than 5MB");
        return;
      }
      setFormData(prev => ({ ...prev, kundliFile: file }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFormErrors({});

    if (!user) {
      toast.error("Please login to continue");
      router.push("/login");
      return;
    }

    if (!validateForm()) {
      setError("Please fix the errors in the form");
      toast.error("Please fix the errors in the form");
      return;
    }

    if (!selectedService) {
      setError("Please select a service");
      toast.error("Please select a service");
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare booking payload for backend API
      const bookingPayload = {
        userId: user.uid,
        userName: formData.name || user.displayName || undefined,
        userEmail: formData.email || user.email || undefined,
        userPhone: formData.phone || user.phoneNumber || undefined,
        serviceType: formData.serviceType,
        serviceName: selectedService.name,
        preferredDate: formData.preferredDate,
        preferredTime: selectedTimeSlot ? `${selectedTimeSlot.start} - ${selectedTimeSlot.end}` : formData.preferredTime,
        location: formData.location || "",
        message: formData.message,
        amount: selectedService.price,
      };

      console.log("Submitting booking to /api/bookings:", bookingPayload);

      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingPayload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        // Try to surface validation errors from backend
        if (data.errors && typeof data.errors === "object") {
          const firstKey = Object.keys(data.errors)[0];
          const firstMsg = firstKey ? data.errors[firstKey][0] : null;
          if (firstMsg) {
            throw new Error(firstMsg);
          }
        }
        throw new Error(data.error || "Failed to create booking. Please try again.");
      }

      const createdBooking = data.data?.booking || data.booking;
      const createdId = createdBooking?._id || createdBooking?.id;

      console.log("Booking created via API with ID:", createdId);

      // Set booking ID and show payment immediately
      setBookingId(createdId || null);
      setShowPayment(true);
      toast.success("Booking request created successfully! Please complete payment.");
      
      // Scroll to top to show payment options
      setTimeout(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 100);
      
    } catch (error: any) {
      console.error("Booking error:", error);
      
      let errorMessage = "Failed to submit booking. Please try again.";
      
      if (error.code === "permission-denied") {
        errorMessage = "Permission denied. Please check your backend/API configuration.";
      } else if (error.code === "unavailable" || error.message?.includes("offline")) {
        errorMessage = "Service is temporarily unavailable. Please check your internet connection and try again.";
      } else if (error.code === "failed-precondition") {
        errorMessage = "Please wait a moment and try again.";
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      setError(errorMessage);
      toast.error(errorMessage);
      setIsSubmitting(false);
    }
  };

  // Show payment screen if showPayment is true
  if (showPayment) {
    const serviceToUse = selectedService || services.find(s => s.id === formData.serviceType);
    const amountToUse = serviceToUse?.price || 0;

    if (!serviceToUse) {
      // Fallback if service not found
      return (
        <div className="min-h-screen py-12 px-4 bg-gradient-to-br from-vedic-50 via-amber-50 to-yellow-50">
          <div className="max-w-5xl mx-auto">
            <div className="card bg-red-50 border-2 border-red-200">
              <div className="text-center py-6">
                <AlertCircle className="w-12 h-12 text-red-600 mx-auto mb-4" />
                <h2 className="text-2xl font-bold mb-2 text-red-800">Service Not Found</h2>
                <p className="text-gray-600 mb-4">Please go back and select a service.</p>
                <button onClick={() => setShowPayment(false)} className="btn-primary">
                  Go Back
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen py-12 px-4 bg-gradient-to-br from-vedic-50 via-amber-50 to-yellow-50">
        <div className="max-w-5xl mx-auto">
          {/* Success Header */}
          <div className="card mb-6 bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200">
            <div className="text-center py-6">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                <CheckCircle2 className="w-12 h-12 text-green-600" />
              </div>
              <h2 className="text-3xl font-bold mb-2 text-vedic-800 font-serif">Booking Request Created!</h2>
              <p className="text-gray-600 text-lg">
                Complete payment to confirm your booking
              </p>
              {bookingId && (
                <div className="mt-4 flex items-center justify-center gap-2 text-sm text-gray-500">
                  <span>Booking ID:</span>
                  <span className="font-mono font-semibold text-vedic-600">{bookingId}</span>
                </div>
              )}
            </div>
          </div>

          {/* Service Summary */}
          <div className="card mb-6 border-2 border-vedic-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="text-5xl">{serviceToUse.icon}</div>
                <div>
                  <h3 className="text-xl font-bold text-vedic-800">{serviceToUse.name}</h3>
                  <p className="text-gray-600">{serviceToUse.description}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-600 mb-1">Total Amount</div>
                <div className="text-3xl font-bold text-vedic-600 flex items-center">
                  <IndianRupee className="w-7 h-7" />
                  {amountToUse.toLocaleString()}
                </div>
              </div>
            </div>
          </div>

          <PaymentOptions
            amount={amountToUse}
            userId={user?.uid}
            bookingId={bookingId || undefined}
            onPaymentSuccess={() => {
              toast.success("Payment successful! Booking confirmed.");
              setSubmitSuccess(true);
              setShowPayment(false);
              setTimeout(() => {
                router.push("/dashboard");
              }, 2000);
            }}
          />

          {/* Skip Payment Option */}
          <div className="mt-6 card bg-amber-50 border-2 border-amber-200">
            <div className="text-center py-4">
              <p className="text-sm text-gray-700 mb-3">
                You can complete payment later from your dashboard
              </p>
              <button
                onClick={() => {
                  toast.info("You can complete payment later from your dashboard");
                  router.push("/dashboard");
                }}
                className="btn-secondary border-amber-500 text-amber-700 hover:bg-amber-100"
              >
                Skip Payment for Now
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (submitSuccess) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-green-50 to-emerald-50">
        <div className="max-w-md w-full card text-center bg-white shadow-2xl">
          <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-scale-in">
            <CheckCircle2 className="w-16 h-16 text-green-600" />
          </div>
          <h2 className="text-4xl font-bold mb-4 text-vedic-800 font-serif">Payment Successful! 🎉</h2>
          <p className="text-gray-600 mb-6 text-lg">
            Your booking has been confirmed. Our Shastri will review it and get back to you within 24 hours.
          </p>
          <div className="bg-vedic-50 p-4 rounded-lg mb-6">
            <p className="text-sm text-gray-700">
              You'll receive a confirmation email/SMS shortly with all the details.
            </p>
          </div>
          <button onClick={() => router.push("/dashboard")} className="btn-primary w-full text-lg py-4">
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 px-4 bg-gradient-to-br from-vedic-50 via-amber-50 to-yellow-50">
      <div className="max-w-5xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-vedic-500 to-vedic-600 rounded-full mb-6 shadow-lg">
            <Sparkles className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-5xl font-bold mb-4 font-serif text-vedic-800">
            Book Your Service
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Fill in the details below to request a booking. Our Shastri will review and confirm your appointment.
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-400 p-4 rounded-lg flex items-start gap-3 animate-slide-in">
            <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h3 className="font-semibold text-red-800 mb-1">Error</h3>
              <p className="text-red-700">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-red-600 hover:text-red-800"
            >
              ×
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="card space-y-8 shadow-xl border-2 border-vedic-100">
          {/* Personal Information */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 bg-vedic-100 rounded-lg flex items-center justify-center">
                <span className="text-xl">👤</span>
              </div>
              <h2 className="text-2xl font-bold text-vedic-800">Personal Information</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className={`input-field ${formErrors.name ? 'border-red-500' : ''}`}
                  placeholder="Enter your full name"
                />
                {formErrors.name && (
                  <p className="mt-1 text-sm text-red-600">{formErrors.name}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  className={`input-field ${formErrors.phone ? 'border-red-500' : ''}`}
                  placeholder="+91 98765 43210"
                />
                {formErrors.phone && (
                  <p className="mt-1 text-sm text-red-600">{formErrors.phone}</p>
                )}
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email Address *
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className={`input-field ${formErrors.email ? 'border-red-500' : ''}`}
                  placeholder="your.email@example.com"
                />
                {formErrors.email && (
                  <p className="mt-1 text-sm text-red-600">{formErrors.email}</p>
                )}
              </div>
            </div>
          </div>

          {/* Service Selection */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 bg-vedic-100 rounded-lg flex items-center justify-center">
                <Star className="w-5 h-5 text-vedic-600" />
              </div>
              <h2 className="text-2xl font-bold text-vedic-800">Service Details</h2>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Select Service *
              </label>
              <select
                name="serviceType"
                value={formData.serviceType}
                onChange={handleChange}
                required
                className={`input-field ${formErrors.serviceType ? 'border-red-500' : ''}`}
              >
                <option value="">Choose a service...</option>
                {services.map(service => (
                  <option key={service.id} value={service.id}>
                    {service.icon} {service.name} - ₹{service.price.toLocaleString()}
                  </option>
                ))}
              </select>
              {formErrors.serviceType && (
                <p className="mt-1 text-sm text-red-600">{formErrors.serviceType}</p>
              )}
            </div>

            {selectedService && (
              <div className="mt-6 p-6 bg-gradient-to-r from-vedic-50 to-amber-50 rounded-xl border-2 border-vedic-200">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="text-4xl">{selectedService.icon}</div>
                    <div>
                      <h3 className="text-xl font-bold text-vedic-800">{selectedService.name}</h3>
                      <p className="text-sm text-gray-600">{selectedService.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-600 mb-1">Price</div>
                    <div className="text-3xl font-bold text-vedic-600 flex items-center">
                      <IndianRupee className="w-7 h-7" />
                      {selectedService.price.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Date & Time */}
          <div>
            <div className="flex items-center gap-2 mb-6">
              <div className="w-10 h-10 bg-vedic-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-5 h-5 text-vedic-600" />
              </div>
              <h2 className="text-2xl font-bold text-vedic-800">Select Date & Time Slot</h2>
            </div>
            <CalendarSlotPicker
              onSlotSelect={(date, timeSlot) => {
                setFormData(prev => ({
                  ...prev,
                  preferredDate: date,
                  preferredTime: `${timeSlot.start} - ${timeSlot.end}`,
                }));
                setSelectedTimeSlot(timeSlot);
                // Clear errors
                setFormErrors(prev => ({
                  ...prev,
                  preferredDate: "",
                  preferredTime: "",
                }));
              }}
              selectedDate={formData.preferredDate}
              selectedTimeSlot={selectedTimeSlot || undefined}
            />
            {(formErrors.preferredDate || formErrors.preferredTime) && (
              <p className="mt-2 text-sm text-red-600">
                {formErrors.preferredDate || formErrors.preferredTime}
              </p>
            )}
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <MapPin className="w-4 h-4 inline mr-1" />
              Location (for on-location services)
            </label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              className="input-field"
              placeholder="Enter your complete address (optional)"
            />
          </div>

          {/* Message */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Message / Problem Description *
            </label>
            <textarea
              name="message"
              value={formData.message}
              onChange={handleChange}
              required
              rows={6}
              className={`input-field ${formErrors.message ? 'border-red-500' : ''}`}
              placeholder="Please describe your requirement, problem, or what you hope to achieve from this service..."
            />
            {formErrors.message && (
              <p className="mt-1 text-sm text-red-600">{formErrors.message}</p>
            )}
            <p className="mt-2 text-sm text-gray-500">
              The more details you provide, the better our Shastri can help you.
            </p>
          </div>

          {/* Kundli Upload */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              <Upload className="w-4 h-4 inline mr-1" />
              Upload Kundli (Optional)
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-vedic-400 transition-colors">
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleFileChange}
                className="hidden"
                id="kundli-upload"
              />
              <label
                htmlFor="kundli-upload"
                className="cursor-pointer flex flex-col items-center"
              >
                <Upload className="w-8 h-8 text-gray-400 mb-2" />
                <span className="text-sm text-gray-600">
                  {formData.kundliFile ? formData.kundliFile.name : "Click to upload or drag and drop"}
                </span>
                <span className="text-xs text-gray-500 mt-1">PDF, JPG, PNG (Max 5MB)</span>
              </label>
            </div>
            {formData.kundliFile && (
              <div className="mt-3 flex items-center gap-2 text-sm text-green-600 bg-green-50 p-2 rounded">
                <CheckCircle2 className="w-4 h-4" />
                <span>File selected: {formData.kundliFile.name}</span>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-6 border-t-2 border-gray-100">
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary w-full text-lg py-4 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <Loader className="w-5 h-5 animate-spin" />
                  <span>Submitting Booking Request...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-5 h-5" />
                  <span>Submit Booking Request & Proceed to Payment</span>
                </>
              )}
            </button>
            <div className="mt-4 text-center space-y-2">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-2">
                <p className="text-sm text-blue-800 font-semibold">
                  💳 Payment will be required after submitting the booking request
                </p>
              </div>
              <p className="text-sm text-gray-500">
                * Status will be "Pending" until Shastri accepts your request
              </p>
              <p className="text-xs text-gray-400">
                You'll receive a confirmation email/SMS once your booking is accepted
              </p>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function BookingPage() {
  return (
    <ProtectedRoute>
      <BookingContent />
    </ProtectedRoute>
  );
}
