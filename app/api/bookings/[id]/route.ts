import { NextRequest } from 'next/server';
import connectDB from '@/lib/db';
import Booking from '@/lib/models/Booking';
import { bookingUpdateSchema } from '@/lib/validations';
import { successResponse, errorResponse, notFoundResponse, validationErrorResponse } from '@/lib/api-utils';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();

    const booking = await Booking.findById(params.id);

    if (!booking) {
      return notFoundResponse('Booking not found');
    }

    return successResponse(booking);
  } catch (error: any) {
    console.error('Fetch booking error:', error);
    return errorResponse(
      error.message || 'Failed to fetch booking',
      500
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();

    const body = await request.json();
    
    // Validate request body
    const validationResult = bookingUpdateSchema.safeParse(body);
    if (!validationResult.success) {
      const errors: Record<string, string[]> = {};
      validationResult.error.errors.forEach((err) => {
        const path = err.path.join('.');
        if (!errors[path]) errors[path] = [];
        errors[path].push(err.message);
      });
      return validationErrorResponse(errors);
    }

    const { status, confirmedDate, confirmedTime, rejectionReason } = validationResult.data;

    const booking = await Booking.findById(params.id);

    if (!booking) {
      return notFoundResponse('Booking not found');
    }

    // Update fields
    if (status) {
      // Validate status transition
      const validTransitions: Record<string, string[]> = {
        pending: ['accepted', 'rejected', 'cancelled'],
        accepted: ['completed', 'cancelled'],
        rejected: [],
        completed: [],
        cancelled: [],
      };

      const currentStatus = booking.status;
      if (!validTransitions[currentStatus]?.includes(status)) {
        return errorResponse(
          `Cannot transition from ${currentStatus} to ${status}`,
          400
        );
      }

      booking.status = status;
    }

    if (confirmedDate) {
      const date = new Date(confirmedDate);
      if (isNaN(date.getTime())) {
        return errorResponse('Invalid confirmed date format', 400);
      }
      booking.confirmedDate = date;
    }

    if (confirmedTime) {
      booking.confirmedTime = confirmedTime;
    }

    if (rejectionReason) {
      booking.rejectionReason = rejectionReason;
    }

    await booking.save();

    return successResponse(booking, 'Booking updated successfully');
  } catch (error: any) {
    console.error('Update booking error:', error);
    return errorResponse(
      error.message || 'Failed to update booking',
      500
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();

    const booking = await Booking.findById(params.id);

    if (!booking) {
      return notFoundResponse('Booking not found');
    }

    // Only allow deletion of pending or cancelled bookings
    if (!['pending', 'cancelled'].includes(booking.status)) {
      return errorResponse(
        'Cannot delete booking with status: ' + booking.status,
        400
      );
    }

    await booking.deleteOne();

    return successResponse(null, 'Booking deleted successfully');
  } catch (error: any) {
    console.error('Delete booking error:', error);
    return errorResponse(
      error.message || 'Failed to delete booking',
      500
    );
  }
}




