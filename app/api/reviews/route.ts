import { NextRequest } from 'next/server';
import connectDB from '@/lib/db';
import Review from '@/lib/models/Review';
import Booking from '@/lib/models/Booking';
import { reviewSchema } from '@/lib/validations';
import { successResponse, errorResponse, validationErrorResponse } from '@/lib/api-utils';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    
    // Validate request body
    const validationResult = reviewSchema.safeParse(body);
    if (!validationResult.success) {
      const errors: Record<string, string[]> = {};
      validationResult.error.errors.forEach((err) => {
        const path = err.path.join('.');
        if (!errors[path]) errors[path] = [];
        errors[path].push(err.message);
      });
      return validationErrorResponse(errors);
    }

    const { bookingId, userId, userName, rating, reviewText } = validationResult.data;

    // Verify booking exists and is completed
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return errorResponse('Booking not found', 404);
    }

    if (booking.user !== userId) {
      return errorResponse('You can only review your own bookings', 403);
    }

    if (booking.status !== 'completed') {
      return errorResponse('You can only review completed bookings', 400);
    }

    // Check if review already exists
    const existingReview = await Review.findOne({ bookingId, userId });
    if (existingReview) {
      return errorResponse('You have already reviewed this booking', 400);
    }

    // Create review
    const review = new Review({
      bookingId,
      userId,
      userName,
      rating,
      reviewText: reviewText || undefined,
      status: 'pending', // Requires admin approval
    });

    await review.save();

    return successResponse(review, 'Review submitted successfully. It will be published after approval.', 201);
  } catch (error: any) {
    console.error('Review creation error:', error);
    
    // Handle duplicate key errors
    if (error.code === 11000) {
      return errorResponse('You have already reviewed this booking', 409);
    }
    
    return errorResponse(
      error.message || 'Failed to create review',
      500,
      'An error occurred while creating the review'
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const bookingId = searchParams.get('bookingId');
    const userId = searchParams.get('userId');
    const status = searchParams.get('status'); // 'approved', 'pending', 'rejected'
    const limit = parseInt(searchParams.get('limit') || '50');
    const page = parseInt(searchParams.get('page') || '1');
    const skip = (page - 1) * limit;

    const query: any = {};
    if (bookingId) query.bookingId = bookingId;
    if (userId) query.userId = userId;
    if (status) {
      const validStatuses = ['pending', 'approved', 'rejected'];
      if (validStatuses.includes(status)) {
        query.status = status;
      }
    } else {
      // By default, only show approved reviews to public
      query.status = 'approved';
    }

    const [reviews, total] = await Promise.all([
      Review.find(query)
        .sort({ createdAt: -1 })
        .limit(limit)
        .skip(skip),
      Review.countDocuments(query),
    ]);

    // Calculate average rating
    const avgRating = reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

    return successResponse({
      reviews,
      averageRating: Math.round(avgRating * 10) / 10, // Round to 1 decimal
      totalReviews: total,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error('Fetch reviews error:', error);
    return errorResponse(
      error.message || 'Failed to fetch reviews',
      500,
      'An error occurred while fetching reviews'
    );
  }
}

