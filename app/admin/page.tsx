"use client";

import { useState, useEffect } from "react";
import { Calendar, Clock, IndianRupee, User, CheckCircle, XCircle, MessageSquare, TrendingUp, Loader, AlertCircle } from "lucide-react";
import EarningsDashboard from "@/components/EarningsDashboard";
import { useToastContext } from "@/components/ToastProvider";
import AdminProtectedRoute from "@/components/AdminProtectedRoute";

interface Booking {
  _id: string;
  user: string; // Firebase UID
  userName?: string; // User's name (stored at booking time)
  userEmail?: string; // User's email (stored at booking time)
  userPhone?: string; // User's phone (stored at booking time)
  serviceName: string;
  serviceType: string;
  preferredDate: string;
  preferredTime: string;
  status: "pending" | "accepted" | "rejected" | "completed" | "cancelled";
  amount: number;
  location: string;
  message: string;
  paymentStatus: "pending" | "paid" | "refunded";
  createdAt: string;
}

function AdminDashboardContent() {
  const [activeTab, setActiveTab] = useState<"bookings" | "schedule" | "payments" | "analytics" | "reviews">("bookings");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [reviews, setReviews] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingReviews, setIsLoadingReviews] = useState(false);
  const [isUpdating, setIsUpdating] = useState<string | null>(null);
  const [holidayDate, setHolidayDate] = useState<string>("");
  const [isSavingHoliday, setIsSavingHoliday] = useState(false);
  const toast = useToastContext();

  useEffect(() => {
    loadBookings();
    if (activeTab === "reviews") {
      loadReviews();
    }
  }, [activeTab]);

  const loadReviews = async () => {
    setIsLoadingReviews(true);
    try {
      const response = await fetch("/api/reviews?status=pending");
      const data = await response.json();
      
      if (data.success) {
        setReviews(data.data?.reviews || []);
      } else {
        toast.error(data.error || "Failed to load reviews");
      }
    } catch (error: any) {
      console.error("Error loading reviews:", error);
      toast.error("Failed to load reviews. Please try again.");
    } finally {
      setIsLoadingReviews(false);
    }
  };

  const handleReviewApproval = async (reviewId: string, status: "approved" | "rejected") => {
    setIsUpdating(reviewId);
    try {
      const response = await fetch(`/api/reviews/${reviewId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      const data = await response.json();
      
      if (data.success) {
        toast.success(`Review ${status} successfully`);
        loadReviews();
      } else {
        toast.error(data.error || `Failed to ${status} review`);
      }
    } catch (error: any) {
      console.error("Error updating review:", error);
      toast.error(`Failed to ${status} review. Please try again.`);
    } finally {
      setIsUpdating(null);
    }
  };

  const loadBookings = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/bookings");
      const data = await response.json();
      
      if (data.success) {
        setBookings(data.data?.bookings || data.bookings || []);
      } else {
        toast.error(data.error || "Failed to load bookings");
      }
    } catch (error: any) {
      console.error("Error loading bookings:", error);
      toast.error("Failed to load bookings. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAccept = async (id: string) => {
    setIsUpdating(id);
    try {
      const response = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "accepted",
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        toast.success("Booking accepted successfully");
        loadBookings();
      } else {
        toast.error(data.error || "Failed to accept booking");
      }
    } catch (error: any) {
      console.error("Error accepting booking:", error);
      toast.error("Failed to accept booking. Please try again.");
    } finally {
      setIsUpdating(null);
    }
  };

  const handleReject = async (id: string) => {
    const reason = prompt("Reason for rejection:");
    if (!reason) return;

    setIsUpdating(id);
    try {
      const response = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "rejected",
          rejectionReason: reason,
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        toast.success("Booking rejected");
        loadBookings();
      } else {
        toast.error(data.error || "Failed to reject booking");
      }
    } catch (error: any) {
      console.error("Error rejecting booking:", error);
      toast.error("Failed to reject booking. Please try again.");
    } finally {
      setIsUpdating(null);
    }
  };

  const handleComplete = async (id: string) => {
    setIsUpdating(id);
    try {
      const response = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: "completed",
        }),
      });

      const data = await response.json();
      
      if (data.success) {
        toast.success("Booking marked as completed");
        loadBookings();
      } else {
        toast.error(data.error || "Failed to complete booking");
      }
    } catch (error: any) {
      console.error("Error completing booking:", error);
      toast.error("Failed to complete booking. Please try again.");
    } finally {
      setIsUpdating(null);
    }
  };

  const formatDate = (dateStr: string): string => {
    if (!dateStr) return "-";
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-800 border-yellow-300",
      accepted: "bg-green-100 text-green-800 border-green-300",
      rejected: "bg-red-100 text-red-800 border-red-300",
      completed: "bg-blue-100 text-blue-800 border-blue-300",
      cancelled: "bg-gray-100 text-gray-800 border-gray-300",
    };
    const icons = {
      pending: <Clock className="w-4 h-4" />,
      accepted: <CheckCircle className="w-4 h-4" />,
      rejected: <XCircle className="w-4 h-4" />,
      completed: <CheckCircle className="w-4 h-4" />,
      cancelled: <XCircle className="w-4 h-4" />,
    };
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 border ${styles[status as keyof typeof styles]}`}>
        {icons[status as keyof typeof icons]}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const totalEarnings = bookings
    .filter(b => (b.status === "accepted" || b.status === "completed") && b.paymentStatus === "paid")
    .reduce((sum, b) => sum + b.amount, 0);

  const pendingBookings = bookings.filter(b => b.status === "pending").length;
  const totalBookings = bookings.length;
  const thisMonthEarnings = bookings
    .filter(b => {
      if (b.status !== "accepted" && b.status !== "completed") return false;
      if (b.paymentStatus !== "paid") return false;
      const bookingDate = new Date(b.createdAt);
      const now = new Date();
      return bookingDate.getMonth() === now.getMonth() && bookingDate.getFullYear() === now.getFullYear();
    })
    .reduce((sum, b) => sum + b.amount, 0);

  return (
    <div className="min-h-screen py-12 px-4 bg-gradient-to-br from-gray-50 to-amber-50">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 font-serif text-vedic-800">Shastri Dashboard</h1>
          <p className="text-gray-600">Manage bookings, schedule, and payments</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="card bg-gradient-to-br from-vedic-500 to-vedic-600 text-white shadow-lg">
            <div className="text-sm opacity-90 mb-1">Pending Requests</div>
            <div className="text-3xl font-bold">{pendingBookings}</div>
          </div>
          <div className="card shadow-lg">
            <div className="text-sm text-gray-600 mb-1">Total Bookings</div>
            <div className="text-3xl font-bold text-vedic-600">{totalBookings}</div>
          </div>
          <div className="card shadow-lg">
            <div className="text-sm text-gray-600 mb-1">Total Earnings</div>
            <div className="text-3xl font-bold text-green-600">₹{totalEarnings.toLocaleString()}</div>
          </div>
          <div className="card shadow-lg">
            <div className="text-sm text-gray-600 mb-1">This Month</div>
            <div className="text-3xl font-bold text-vedic-600">₹{thisMonthEarnings.toLocaleString()}</div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6 bg-white rounded-t-lg px-4 shadow-sm">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab("bookings")}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === "bookings"
                  ? "border-vedic-500 text-vedic-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              Booking Requests
            </button>
            <button
              onClick={() => setActiveTab("schedule")}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === "schedule"
                  ? "border-vedic-500 text-vedic-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              Schedule
            </button>
            <button
              onClick={() => setActiveTab("payments")}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === "payments"
                  ? "border-vedic-500 text-vedic-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              Payments
            </button>
            <button
              onClick={() => setActiveTab("analytics")}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === "analytics"
                  ? "border-vedic-500 text-vedic-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              Analytics
            </button>
          </nav>
        </div>

        {/* Bookings Tab */}
        {activeTab === "bookings" && (
          <div className="space-y-4">
            {isLoading ? (
              <div className="card text-center py-12">
                <Loader className="w-8 h-8 animate-spin mx-auto mb-4 text-vedic-600" />
                <p className="text-gray-600">Loading bookings...</p>
              </div>
            ) : bookings.length === 0 ? (
              <div className="card text-center py-12">
                <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 text-lg">No bookings found</p>
              </div>
            ) : (
              bookings.map((booking) => (
                <div key={booking._id} className="card shadow-lg hover:shadow-xl transition-shadow">
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-3">
                        <h3 className="text-xl font-bold text-vedic-800">{booking.serviceName}</h3>
                        {getStatusBadge(booking.status)}
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <div className="text-sm text-gray-600 mb-1">Client Information</div>
                          <div className="font-semibold text-gray-800">{booking.userName || "N/A"}</div>
                          <div className="text-sm text-gray-600">{booking.userEmail || "N/A"}</div>
                          <div className="text-sm text-gray-600">{booking.userPhone || "N/A"}</div>
                        </div>
                        <div>
                          <div className="text-sm text-gray-600 mb-1">Booking Details</div>
                          <div className="flex items-center mb-1 text-gray-800">
                            <Calendar className="w-4 h-4 mr-2 text-vedic-600" />
                            {formatDate(booking.preferredDate)} at {booking.preferredTime}
                          </div>
                          <div className="flex items-center mb-1 text-gray-800">
                            <IndianRupee className="w-4 h-4 mr-2 text-vedic-600" />
                            ₹{booking.amount.toLocaleString()}
                          </div>
                          <div className="text-sm text-gray-600">{booking.location || "Online"}</div>
                          <div className="text-sm mt-1">
                            Payment: <span className={`font-semibold ${booking.paymentStatus === "paid" ? "text-green-600" : "text-yellow-600"}`}>
                              {booking.paymentStatus}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-vedic-50 p-3 rounded-lg border border-vedic-200">
                        <div className="text-sm font-semibold mb-1 text-vedic-800">Message:</div>
                        <div className="text-sm text-gray-700">{booking.message}</div>
                      </div>
                    </div>

                    {booking.status === "pending" && (
                      <div className="flex flex-col gap-2 lg:w-48">
                        <button
                          onClick={() => handleAccept(booking._id)}
                          disabled={isUpdating === booking._id}
                          className="btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          {isUpdating === booking._id ? (
                            <Loader className="w-4 h-4 animate-spin" />
                          ) : (
                            <CheckCircle className="w-5 h-5" />
                          )}
                          Accept
                        </button>
                        <button
                          onClick={() => handleReject(booking._id)}
                          disabled={isUpdating === booking._id}
                          className="btn-secondary border-red-500 text-red-600 hover:bg-red-50 flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          {isUpdating === booking._id ? (
                            <Loader className="w-4 h-4 animate-spin" />
                          ) : (
                            <XCircle className="w-5 h-5" />
                          )}
                          Reject
                        </button>
                      </div>
                    )}

                    {booking.status === "accepted" && (
                      <div className="flex flex-col gap-2 lg:w-48">
                        <button
                          onClick={() => handleComplete(booking._id)}
                          disabled={isUpdating === booking._id}
                          className="btn-primary flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          {isUpdating === booking._id ? (
                            <Loader className="w-4 h-4 animate-spin" />
                          ) : (
                            <CheckCircle className="w-5 h-5" />
                          )}
                          Mark Complete
                        </button>
                        <button className="flex items-center justify-center gap-2 text-vedic-600 hover:text-vedic-700 py-2">
                          <MessageSquare className="w-5 h-5" />
                          Chat with Client
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Schedule Tab */}
        {activeTab === "schedule" && (
          <div className="card shadow-lg p-6 space-y-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-full bg-vedic-100 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-vedic-600" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-800">Schedule Management</h3>
                <p className="text-gray-600 text-sm">
                  Block specific dates when you are not available for any bookings.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select date to block (mark as holiday)
                </label>
                <input
                  type="date"
                  value={holidayDate}
                  onChange={(e) => setHolidayDate(e.target.value)}
                  min={new Date().toISOString().split("T")[0]}
                  className="input-field"
                />
                <p className="mt-2 text-xs text-gray-500">
                  Devotees will not be able to choose this date for new bookings.
                </p>
              </div>

              <div className="flex flex-col justify-end gap-3">
                <button
                  disabled={!holidayDate || isSavingHoliday}
                  onClick={async () => {
                    if (!holidayDate) return;
                    setIsSavingHoliday(true);
                    try {
                      const res = await fetch("/api/availability", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          date: holidayDate,
                          isHoliday: true,
                          notes: "Blocked by admin",
                        }),
                      });
                      const data = await res.json();
                      if (!res.ok || !data.success) {
                        throw new Error(data.error || "Failed to update schedule");
                      }
                      toast.success("Date blocked successfully. New bookings will not be allowed on this day.");
                    } catch (error: any) {
                      console.error("Error updating schedule:", error);
                      toast.error(error.message || "Failed to update schedule. Please try again.");
                    } finally {
                      setIsSavingHoliday(false);
                    }
                  }}
                  className="btn-primary flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSavingHoliday ? (
                    <>
                      <Loader className="w-4 h-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Calendar className="w-4 h-4" />
                      Block Selected Date
                    </>
                  )}
                </button>
                <p className="text-xs text-gray-500">
                  Note: Existing bookings on this date will remain. This only affects new bookings.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Payments Tab */}
        {activeTab === "payments" && (
          <div className="card shadow-lg">
            <div className="mb-6">
              <h2 className="text-2xl font-bold mb-4 text-vedic-800">Payment Overview</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                  <div className="text-sm text-gray-600 mb-1">Total Earnings</div>
                  <div className="text-2xl font-bold text-green-600">₹{totalEarnings.toLocaleString()}</div>
                </div>
                <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                  <div className="text-sm text-gray-600 mb-1">Pending Payments</div>
                  <div className="text-2xl font-bold text-yellow-600">
                    ₹{bookings.filter(b => b.paymentStatus === "pending").reduce((sum, b) => sum + b.amount, 0).toLocaleString()}
                  </div>
                </div>
                <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                  <div className="text-sm text-gray-600 mb-1">Available for Withdrawal</div>
                  <div className="text-2xl font-bold text-blue-600">₹{totalEarnings.toLocaleString()}</div>
                </div>
              </div>
            </div>
            <button className="btn-primary">Withdraw Funds</button>
          </div>
        )}

        {/* Reviews Tab */}
        {activeTab === "reviews" && (
          <div className="space-y-4">
            <div className="card bg-gradient-to-r from-vedic-50 to-amber-50 p-4 mb-4">
              <h3 className="text-xl font-bold text-vedic-800 mb-2">Review Management</h3>
              <p className="text-gray-600 text-sm">
                Approve or reject reviews submitted by users. Only approved reviews will be displayed publicly.
              </p>
            </div>
            {isLoadingReviews ? (
              <div className="card text-center py-12">
                <Loader className="w-8 h-8 animate-spin mx-auto mb-4 text-vedic-600" />
                <p className="text-gray-600">Loading reviews...</p>
              </div>
            ) : reviews.length === 0 ? (
              <div className="card text-center py-12">
                <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 text-lg">No pending reviews</p>
                <p className="text-gray-500 text-sm mt-2">All reviews have been processed</p>
              </div>
            ) : (
              reviews.map((review) => (
                <div key={review._id} className="card shadow-lg">
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-semibold text-vedic-800">
                          {review.userName || "Anonymous"}
                        </h4>
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <span
                              key={star}
                              className={`text-lg ${
                                star <= review.rating ? "text-yellow-400" : "text-gray-300"
                              }`}
                            >
                              ★
                            </span>
                          ))}
                        </div>
                        <span className="text-sm text-gray-500">
                          ({review.rating}/5)
                        </span>
                      </div>
                      {review.reviewText && (
                        <p className="text-gray-700 mb-2 bg-gray-50 p-3 rounded-lg">
                          "{review.reviewText}"
                        </p>
                      )}
                      <p className="text-xs text-gray-500">
                        Booking ID: {review.bookingId} | Submitted: {new Date(review.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-2 lg:flex-col">
                      <button
                        onClick={() => handleReviewApproval(review._id, "approved")}
                        disabled={isUpdating === review._id}
                        className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 flex items-center justify-center gap-2 min-w-[100px]"
                      >
                        {isUpdating === review._id ? (
                          <Loader className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <CheckCircle className="w-4 h-4" />
                            Approve
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => handleReviewApproval(review._id, "rejected")}
                        disabled={isUpdating === review._id}
                        className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50 flex items-center justify-center gap-2 min-w-[100px]"
                      >
                        {isUpdating === review._id ? (
                          <Loader className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <XCircle className="w-4 h-4" />
                            Reject
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === "analytics" && (
          <div>
            <EarningsDashboard />
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  return (
    <AdminProtectedRoute>
      <AdminDashboardContent />
    </AdminProtectedRoute>
  );
}
