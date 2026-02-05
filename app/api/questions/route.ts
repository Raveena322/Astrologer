import { NextRequest } from 'next/server';
import connectDB from '@/lib/db';
import Question from '@/lib/models/Question';
import { questionSchema } from '@/lib/validations';
import { successResponse, errorResponse, validationErrorResponse } from '@/lib/api-utils';

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    
    // Validate request body
    const validationResult = questionSchema.safeParse(body);
    if (!validationResult.success) {
      const errors: Record<string, string[]> = {};
      validationResult.error.errors.forEach((err) => {
        const path = err.path.join('.');
        if (!errors[path]) errors[path] = [];
        errors[path].push(err.message);
      });
      return validationErrorResponse(errors);
    }

    const { userId, question } = validationResult.data;

    const newQuestion = new Question({
      user: userId,
      question,
      status: 'pending',
      amount: 299,
      paymentStatus: 'pending',
    });

    await newQuestion.save();

    return successResponse(newQuestion, 'Question submitted successfully', 201);
  } catch (error: any) {
    console.error('Question creation error:', error);
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors: Record<string, string[]> = {};
      Object.keys(error.errors).forEach((key) => {
        errors[key] = [error.errors[key].message];
      });
      return validationErrorResponse(errors);
    }

    return errorResponse(
      error.message || 'Failed to submit question',
      500,
      'An error occurred while submitting the question'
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
      const validStatuses = ['pending', 'answered'];
      if (validStatuses.includes(status)) {
        query.status = status;
      }
    }

    const [questions, total] = await Promise.all([
      Question.find(query)
        .sort({ createdAt: -1 })
        .limit(limit)
        .skip(skip),
      Question.countDocuments(query),
    ]);

    return successResponse({
      questions,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error: any) {
    console.error('Fetch questions error:', error);
    return errorResponse(
      error.message || 'Failed to fetch questions',
      500,
      'An error occurred while fetching questions'
    );
  }
}




