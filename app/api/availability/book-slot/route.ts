import { NextRequest } from 'next/server';
import connectDB from '@/lib/db';
import Availability from '@/lib/models/Availability';
import { successResponse, errorResponse } from '@/lib/api-utils';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { date, timeSlot, bookingId } = body;

    if (!date || !timeSlot || !bookingId) {
      return errorResponse('Date, time slot, and booking ID are required', 400);
    }

    const availability = await Availability.findOne({ date: new Date(date) });

    if (!availability) {
      return errorResponse('No availability found for this date', 404);
    }

    // Find and book the slot
    const slot = availability.timeSlots.find(
      (s: any) => s.start === timeSlot.start && s.end === timeSlot.end
    );

    if (!slot) {
      return errorResponse('Time slot not found', 404);
    }

    if (!slot.isAvailable) {
      return errorResponse('Time slot is already booked', 400);
    }

    // Mark slot as booked
    slot.isAvailable = false;
    slot.bookingId = bookingId;

    await availability.save();

    return successResponse(availability, 'Slot booked successfully');
  } catch (error: any) {
    console.error('Book slot error:', error);
    return errorResponse(
      error.message || 'Failed to book slot',
      500
    );
  }
}

