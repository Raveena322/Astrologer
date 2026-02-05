import { NextRequest } from 'next/server';
import connectDB from '@/lib/db';
import Booking from '@/lib/models/Booking';
import { bookingSchema } from '@/lib/validations';
import { successResponse, errorResponse, validationErrorResponse } from '@/lib/api-utils';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    
    // Validate request body
    const validationResult = bookingSchema.safeParse(body);
    if (!validationResult.success) {
      const errors: Record<string, string[]> = {};
      validationResult.error.errors.forEach((err) => {
        const path = err.path.join('.');
        if (!errors[path]) errors[path] = [];
        errors[path].push(err.message);
      });
      return validationErrorResponse(errors);
    }

    const {
      userId,
      userName,
      userEmail,
      userPhone,
      serviceType,
      serviceName,
      preferredDate,
      preferredTime,
      location,
      message,
      kundliFile,
      amount,
    } = validationResult.data;

    // Check if date is in the past
    const bookingDate = new Date(preferredDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (bookingDate < today) {
      return errorResponse('Preferred date cannot be in the past', 400);
    }

    const booking = new Booking({
      user: userId,
      userName: userName || undefined,
      userEmail: userEmail || undefined,
      userPhone: userPhone || undefined,
      serviceType,
      serviceName,
      preferredDate: bookingDate,
      preferredTime,
      location: location || 'Online',
      message,
      kundliFile,
      amount,
      status: 'pending',
      paymentStatus: 'pending',
    });

    await booking.save();

    return successResponse(booking, 'Booking created successfully', 201);
  } catch (error: any) {
    console.error('Booking creation error:', error);
    
    // Handle duplicate key errors
    if (error.code === 11000) {
      return errorResponse('Booking already exists', 409);
    }
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors: Record<string, string[]> = {};
      Object.keys(error.errors).forEach((key) => {
        errors[key] = [error.errors[key].message];
      });
      return validationErrorResponse(errors);
    }

    return errorResponse(
      error.message || 'Failed to create booking',
      500,
      'An error occurred while creating the booking'
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '50');
    const page = parseInt(searchParams.get('page') || '1');
    const skip = (page - 1) * limit;

    const query: any = {};
    if (userId) query.user = userId;
    if (status) {
      const validStatuses = ['pending', 'accepted', 'rejected', 'completed', 'cancelled'];
      if (validStatuses.includes(status)) {
        query.status = status;
      }
    }

    const [bookings, total] = await Promise.all([
      Booking.find(query)
        .sort({ createdAt: -1 })
        .limit(limit)
        .skip(skip),
      Booking.countDocuments(query),
    ]);

    return successResponse({
      bookings,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error('Fetch bookings error:', error);
    return errorResponse(
      error.message || 'Failed to fetch bookings',
      500,
      'An error occurred while fetching bookings'
    );
  }
}




