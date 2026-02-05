import { NextRequest } from 'next/server';
import connectDB from '@/lib/db';
import Review from '@/lib/models/Review';
import { reviewUpdateSchema } from '@/lib/validations';
import { successResponse, errorResponse, validationErrorResponse, notFoundResponse } from '@/lib/api-utils';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();

    const body = await request.json();
    
    // Validate request body
    const validationResult = reviewUpdateSchema.safeParse(body);
    if (!validationResult.success) {
      const errors: Record<string, string[]> = {};
      validationResult.error.errors.forEach((err) => {
        const path = err.path.join('.');
        if (!errors[path]) errors[path] = [];
        errors[path].push(err.message);
      });
      return validationErrorResponse(errors);
    }

    const { status, adminNotes } = validationResult.data;

    const review = await Review.findById(params.id);

    if (!review) {
      return notFoundResponse('Review not found');
    }

    // Update fields
    if (status) {
      review.status = status;
    }

    if (adminNotes !== undefined) {
      review.adminNotes = adminNotes;
    }

    await review.save();

    return successResponse(review, 'Review updated successfully');
  } catch (error: any) {
    console.error('Update review error:', error);
    return errorResponse(
      error.message || 'Failed to update review',
      500
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await connectDB();

    const review = await Review.findById(params.id);

    if (!review) {
      return notFoundResponse('Review not found');
    }

    return successResponse(review);
  } catch (error: any) {
    console.error('Get review error:', error);
    return errorResponse(
      error.message || 'Failed to fetch review',
      500
    );
  }
}

