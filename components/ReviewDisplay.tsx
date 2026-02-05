"use client";

import { Star } from "lucide-react";

interface Review {
  _id: string;
  userName?: string;
  rating: number;
  reviewText?: string;
  createdAt: string;
}

interface ReviewDisplayProps {
  reviews: Review[];
  averageRating?: number;
  totalReviews?: number;
  showStats?: boolean;
}

export default function ReviewDisplay({ 
  reviews, 
  averageRating, 
  totalReviews,
  showStats = true 
}: ReviewDisplayProps) {
  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= rating
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-300"
            }`}
          />
        ))}
      </div>
    );
  };

  const formatDate = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Section */}
      {showStats && averageRating !== undefined && (
        <div className="card bg-gradient-to-r from-vedic-50 to-amber-50 p-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-4xl font-bold text-vedic-800">
                  {averageRating.toFixed(1)}
                </span>
                <div className="flex gap-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-6 h-6 ${
                        star <= Math.round(averageRating)
                          ? "fill-yellow-400 text-yellow-400"
                          : "text-gray-300"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="text-gray-600">
                Based on {totalReviews || reviews.length} {totalReviews === 1 ? 'review' : 'reviews'}
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-vedic-600">
                ⭐ {averageRating.toFixed(1)}
              </p>
              <p className="text-sm text-gray-600">Average Rating</p>
            </div>
          </div>
        </div>
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews.length === 0 ? (
          <div className="card text-center py-8">
            <p className="text-gray-500">No reviews yet. Be the first to review!</p>
          </div>
        ) : (
          reviews.map((review) => (
            <div key={review._id} className="card">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <h4 className="font-semibold text-vedic-800">
                    {review.userName || "Anonymous"}
                  </h4>
                  <p className="text-xs text-gray-500">
                    {formatDate(review.createdAt)}
                  </p>
                </div>
                {renderStars(review.rating)}
              </div>
              {review.reviewText && (
                <p className="text-gray-700 mt-3">{review.reviewText}</p>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

