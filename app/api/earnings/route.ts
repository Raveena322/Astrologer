import { NextRequest } from 'next/server';
import connectDB from '@/lib/db';
import Booking from '@/lib/models/Booking';
import Review from '@/lib/models/Review';
import { successResponse, errorResponse } from '@/lib/api-utils';

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const period = searchParams.get('period') || 'month'; // 'day', 'week', 'month', 'year'
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    // Calculate date range based on period
    const now = new Date();
    let dateFilter: any = {};

    if (startDate && endDate) {
      dateFilter.createdAt = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    } else {
      switch (period) {
        case 'day':
          dateFilter.createdAt = {
            $gte: new Date(now.setHours(0, 0, 0, 0)),
          };
          break;
        case 'week':
          const weekAgo = new Date(now);
          weekAgo.setDate(weekAgo.getDate() - 7);
          dateFilter.createdAt = { $gte: weekAgo };
          break;
        case 'month':
          const monthAgo = new Date(now);
          monthAgo.setMonth(monthAgo.getMonth() - 1);
          dateFilter.createdAt = { $gte: monthAgo };
          break;
        case 'year':
          const yearAgo = new Date(now);
          yearAgo.setFullYear(yearAgo.getFullYear() - 1);
          dateFilter.createdAt = { $gte: yearAgo };
          break;
      }
    }

    // Get all bookings with filters
    const allBookings = await Booking.find({
      ...dateFilter,
      paymentStatus: 'paid',
    });

    // Calculate earnings
    const totalEarnings = allBookings.reduce((sum, b) => sum + (b.amount || 0), 0);
    const totalBookings = allBookings.length;
    const completedBookings = allBookings.filter(b => b.status === 'completed').length;
    const pendingBookings = allBookings.filter(b => b.status === 'pending' || b.status === 'accepted').length;

    // Get average rating
    const reviews = await Review.find({ status: 'approved' });
    const averageRating = reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

    // Daily earnings breakdown (last 30 days)
    const dailyEarnings: { date: string; earnings: number; bookings: number }[] = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);

      const dayBookings = allBookings.filter(b => {
        const bookingDate = new Date(b.createdAt);
        bookingDate.setHours(0, 0, 0, 0);
        return bookingDate.getTime() === date.getTime();
      });

      dailyEarnings.push({
        date: date.toISOString().split('T')[0],
        earnings: dayBookings.reduce((sum, b) => sum + (b.amount || 0), 0),
        bookings: dayBookings.length,
      });
    }

    // Monthly earnings breakdown (last 12 months)
    const monthlyEarnings: { month: string; earnings: number; bookings: number }[] = [];
    for (let i = 11; i >= 0; i--) {
      const date = new Date(now);
      date.setMonth(date.getMonth() - i);
      date.setDate(1);
      date.setHours(0, 0, 0, 0);

      const nextMonth = new Date(date);
      nextMonth.setMonth(nextMonth.getMonth() + 1);

      const monthBookings = allBookings.filter(b => {
        const bookingDate = new Date(b.createdAt);
        return bookingDate >= date && bookingDate < nextMonth;
      });

      monthlyEarnings.push({
        month: date.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
        earnings: monthBookings.reduce((sum, b) => sum + (b.amount || 0), 0),
        bookings: monthBookings.length,
      });
    }

    // Service type breakdown
    const serviceBreakdown: Record<string, { earnings: number; bookings: number }> = {};
    allBookings.forEach(booking => {
      const serviceType = booking.serviceType || 'other';
      if (!serviceBreakdown[serviceType]) {
        serviceBreakdown[serviceType] = { earnings: 0, bookings: 0 };
      }
      serviceBreakdown[serviceType].earnings += booking.amount || 0;
      serviceBreakdown[serviceType].bookings += 1;
    });

    return successResponse({
      summary: {
        totalEarnings,
        totalBookings,
        completedBookings,
        pendingBookings,
        averageRating: Math.round(averageRating * 10) / 10,
        totalReviews: reviews.length,
      },
      dailyEarnings,
      monthlyEarnings,
      serviceBreakdown: Object.entries(serviceBreakdown).map(([service, data]) => ({
        service,
        ...data,
      })),
    });
  } catch (error: any) {
    console.error('Fetch earnings error:', error);
    return errorResponse(
      error.message || 'Failed to fetch earnings',
      500
    );
  }
}

