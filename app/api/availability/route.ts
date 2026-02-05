import { NextRequest } from 'next/server';
import connectDB from '@/lib/db';
import Availability from '@/lib/models/Availability';
import { successResponse, errorResponse } from '@/lib/api-utils';

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const query: any = { isHoliday: { $ne: true } };
    
    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    } else if (startDate) {
      query.date = { $gte: new Date(startDate) };
    }

    const availabilities = await Availability.find(query)
      .sort({ date: 1 })
      .limit(90); // Next 90 days

    return successResponse({
      availabilities,
    });
  } catch (error: any) {
    console.error('Fetch availability error:', error);
    return errorResponse(
      error.message || 'Failed to fetch availability',
      500
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { date, timeSlots, isHoliday, notes } = body;

    if (!date) {
      return errorResponse('Date is required', 400);
    }

    // Default time slots if not provided
    const defaultTimeSlots = timeSlots || [
      { start: '09:00', end: '12:00', isAvailable: true },
      { start: '14:00', end: '17:00', isAvailable: true },
      { start: '18:00', end: '21:00', isAvailable: true },
    ];

    const availability = await Availability.findOneAndUpdate(
      { date: new Date(date) },
      {
        date: new Date(date),
        timeSlots: defaultTimeSlots,
        isHoliday: isHoliday || false,
        notes: notes || undefined,
      },
      { upsert: true, new: true }
    );

    return successResponse(availability, 'Availability updated successfully');
  } catch (error: any) {
    console.error('Update availability error:', error);
    return errorResponse(
      error.message || 'Failed to update availability',
      500
    );
  }
}

