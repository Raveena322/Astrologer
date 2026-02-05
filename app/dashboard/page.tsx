"use client";

import { useEffect, useMemo, useState } from "react";
import UserProtectedRoute from "@/components/UserProtectedRoute";
import { Calendar, Clock, IndianRupee, MessageSquare, Download, CheckCircle, XCircle, Clock as ClockIcon, Loader, AlertCircle, Star, FileText } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useToastContext } from "@/components/ToastProvider";
import ReviewForm from "@/components/ReviewForm";
import CertificateDownload from "@/components/CertificateDownload";

type BookingRow = {
  id: string;
  serviceName: string;
  preferredDate: string;
  preferredTime: string;
  status: "pending" | "accepted" | "rejected" | "completed" | "cancelled";
  amount: number;
  location: string;
  paymentStatus?: "pending" | "paid" | "failed";
};

function DashboardContent() {
  const [activeTab, setActiveTab] = useState<"bookings" | "payments" | "chat">("bookings");
  const { user } = useAuth();
  const toast = useToastContext();
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [isLoadingBookings, setIsLoadingBookings] = useState(true);
  const [selectedBookingForReview, setSelectedBookingForReview] = useState<string | null>(null);
  const [reviewedBookings, setReviewedBookings] = useState<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!user) return;
      setIsLoadingBookings(true);
      try {
        // Fetch bookings from MongoDB API
        const response = await fetch(`/api/bookings?userId=${user.uid}`);
        const data = await response.json();
        
        if (cancelled) return;
        
        if (!response.ok || !data.success) {
          throw new Error(data.error || "Failed to load bookings");
        }
        
        const bookingsList = data.data?.bookings || data.bookings || [];
        
        const bookingsData = bookingsList.map((booking: any) => {
          // Handle date - could be string or Date
          let dateStr = "";
          if (booking.preferredDate) {
            if (typeof booking.preferredDate === 'string') {
              dateStr = booking.preferredDate.split('T')[0]; // Extract date part
            } else {
              dateStr = new Date(booking.preferredDate).toISOString().split('T')[0];
            }
          }
          
          return {
            id: booking._id || booking.id,
            serviceName: booking.serviceName || "Service",
            preferredDate: dateStr,
            preferredTime: booking.preferredTime || "",
            status: booking.status || "pending",
            amount: Number(booking.amount || 0),
            location: booking.location || "Online",
            paymentStatus: booking.paymentStatus || "pending",
          } satisfies BookingRow;
        });
        
        setBookings(bookingsData);
      } catch (error: any) {
        console.error("Error loading bookings:", error);
        toast.error(error.message || "Failed to load bookings. Please try again.");
      } finally {
        if (!cancelled) setIsLoadingBookings(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [user, toast]);

  const totalSpent = useMemo(() => bookings.reduce((sum, b) => sum + b.amount, 0), [bookings]);
  const pendingCount = useMemo(() => bookings.filter((b) => b.status === "pending").length, [bookings]);
  const completedCount = useMemo(() => bookings.filter((b) => b.status === "completed").length, [bookings]);

  const formatDate = (dateStr: string): string => {
    if (!dateStr) return "-";
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;
      return date.toLocaleDateString();
    } catch {
      return dateStr;
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      pending: "bg-yellow-100 text-yellow-800",
      accepted: "bg-green-100 text-green-800",
      rejected: "bg-red-100 text-red-800",
      completed: "bg-blue-100 text-blue-800",
    };
    const icons = {
      pending: <ClockIcon className="w-4 h-4" />,
      accepted: <CheckCircle className="w-4 h-4" />,
      rejected: <XCircle className="w-4 h-4" />,
      completed: <CheckCircle className="w-4 h-4" />,
    };
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 ${styles[status as keyof typeof styles]}`}>
        {icons[status as keyof typeof icons]}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  return (
    <div className="min-h-screen py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 font-serif text-vedic-800">My Dashboard</h1>
          <p className="text-gray-600">Manage your bookings, payments, and consultations</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="card">
            <div className="text-sm text-gray-600 mb-1">Total Bookings</div>
            <div className="text-3xl font-bold text-vedic-600">{bookings.length}</div>
          </div>
          <div className="card">
            <div className="text-sm text-gray-600 mb-1">Pending</div>
            <div className="text-3xl font-bold text-yellow-600">
              {pendingCount}
            </div>
          </div>
          <div className="card">
            <div className="text-sm text-gray-600 mb-1">Completed</div>
            <div className="text-3xl font-bold text-green-600">
              {completedCount}
            </div>
          </div>
          <div className="card">
            <div className="text-sm text-gray-600 mb-1">Total Spent</div>
            <div className="text-3xl font-bold text-vedic-600">
              ₹{totalSpent.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab("bookings")}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === "bookings"
                  ? "border-vedic-500 text-vedic-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              My Bookings
            </button>
            <button
              onClick={() => setActiveTab("payments")}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === "payments"
                  ? "border-vedic-500 text-vedic-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              Payment History
            </button>
            <button
              onClick={() => setActiveTab("chat")}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === "chat"
                  ? "border-vedic-500 text-vedic-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              Chat with Shastri
            </button>
          </nav>
        </div>

        {/* Bookings Tab */}
        {activeTab === "bookings" && (
          <div className="space-y-4">
            {isLoadingBookings ? (
              <div className="card text-center py-12">
                <Loader className="w-8 h-8 animate-spin mx-auto mb-4 text-vedic-600" />
                <p className="text-gray-600">Loading bookings…</p>
              </div>
            ) : bookings.length === 0 ? (
              <div className="card text-center py-12">
                <AlertCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 text-lg mb-2">No bookings yet.</p>
                <p className="text-sm text-gray-500">Start by booking a service!</p>
              </div>
            ) : (
              bookings.map((booking) => (
                <div key={booking.id} className="card">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-vedic-800">{booking.serviceName}</h3>
                        {getStatusBadge(booking.status)}
                      </div>
                      {booking.status === "accepted" && (
                        <div className="mb-3 p-2 bg-green-50 border border-green-200 rounded-md">
                          <p className="text-sm text-green-800 font-medium">
                            ✅ Your booking request has been accepted by Shastri!
                          </p>
                        </div>
                      )}
                      {booking.status === "rejected" && (
                        <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded-md">
                          <p className="text-sm text-red-800 font-medium">
                            ❌ Your booking request has been rejected. Please contact support for more details.
                          </p>
                        </div>
                      )}
                      {booking.status === "pending" && (
                        <div className="mb-3 p-2 bg-yellow-50 border border-yellow-200 rounded-md">
                          <p className="text-sm text-yellow-800 font-medium">
                            ⏳ Your booking request is pending approval from Shastri. We'll notify you once it's reviewed.
                          </p>
                        </div>
                      )}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-2" />
                          {formatDate(booking.preferredDate)}
                        </div>
                        <div className="flex items-center">
                          <Clock className="w-4 h-4 mr-2" />
                          {booking.preferredTime || "-"}
                        </div>
                        <div className="flex items-center">
                          <IndianRupee className="w-4 h-4 mr-2" />
                          ₹{booking.amount.toLocaleString()}
                        </div>
                        <div>{booking.location || "Online"}</div>
                      </div>
                    </div>
                    <div className="mt-4 md:mt-0 flex items-center gap-4">
                      {booking.status === "completed" && (
                        <>
                          {!reviewedBookings.has(booking.id) && (
                            <button 
                              onClick={() => setSelectedBookingForReview(selectedBookingForReview === booking.id ? null : booking.id)}
                              className="flex items-center gap-2 bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition"
                            >
                              <Star className="w-4 h-4" />
                              Review
                            </button>
                          )}
                          <CertificateDownload 
                            bookingId={booking.id}
                            serviceName={booking.serviceName}
                            className="text-sm"
                          />
                          <button className="flex items-center gap-2 text-vedic-600 hover:text-vedic-700">
                            <Download className="w-4 h-4" />
                            Receipt
                          </button>
                        </>
                      )}
                      <button className="flex items-center gap-2 text-vedic-600 hover:text-vedic-700">
                        <MessageSquare className="w-4 h-4" />
                        Chat
                      </button>
                    </div>
                  </div>
                  {selectedBookingForReview === booking.id && booking.status === "completed" && !reviewedBookings.has(booking.id) && (
                    <div className="mt-4 border-t pt-4">
                      <ReviewForm 
                        bookingId={booking.id} 
                        onSuccess={() => {
                          setSelectedBookingForReview(null);
                          setReviewedBookings(prev => new Set([...prev, booking.id]));
                          toast.success("Review submitted successfully!");
                        }}
                      />
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {/* Payments Tab */}
        {activeTab === "payments" && (
          <div className="card">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-3 px-4 font-semibold">Date</th>
                  <th className="text-left py-3 px-4 font-semibold">Service</th>
                  <th className="text-left py-3 px-4 font-semibold">Amount</th>
                  <th className="text-left py-3 px-4 font-semibold">Status</th>
                  <th className="text-left py-3 px-4 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-gray-500">
                      No payment history yet
                    </td>
                  </tr>
                ) : (
                  bookings.map((b) => (
                    <tr key={b.id} className="border-b">
                      <td className="py-3 px-4">
                        {formatDate(b.preferredDate)}
                      </td>
                      <td className="py-3 px-4">{b.serviceName}</td>
                      <td className="py-3 px-4 font-semibold">₹{b.amount.toLocaleString()}</td>
                      <td className="py-3 px-4">{getStatusBadge((b.paymentStatus || "pending") as any)}</td>
                      <td className="py-3 px-4">
                        <button className="text-vedic-600 hover:text-vedic-700 flex items-center gap-1">
                          <Download className="w-4 h-4" />
                          Receipt
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Chat Tab */}
        {activeTab === "chat" && (
          <div className="card">
            <div className="text-center py-12">
              <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2 text-gray-700">Chat Feature Coming Soon</h3>
              <p className="text-gray-500">
                You'll be able to chat directly with the Shastri about your bookings and questions.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <UserProtectedRoute>
      <DashboardContent />
    </UserProtectedRoute>
  );
}
