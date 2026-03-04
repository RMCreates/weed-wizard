import { useState } from 'react';
import { Star, Loader2, Droplet, Wind, Zap } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import axios from 'axios';
import { API } from '@/App';

const RatingInput = ({ label, icon: Icon, value, onChange, description }) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4 text-amber" />
          <span className="text-sm font-medium text-deep-olive">{label}</span>
        </div>
        <span className="text-sm text-neutral-500">{value}/5</span>
      </div>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className="p-1 transition-transform hover:scale-110"
          >
            <Star
              className={`w-6 h-6 ${star <= value ? 'fill-amber text-amber' : 'text-sage-light'}`}
            />
          </button>
        ))}
      </div>
      <p className="text-xs text-neutral-500">{description}</p>
    </div>
  );
};

export const ReviewForm = ({ strainId, strainName, onSuccess, onCancel }) => {
  const { isAuthenticated } = useAuth();
  const [loading, setLoading] = useState(false);
  const [ratings, setRatings] = useState({
    overall: 0,
    dryness: 0,
    smoothness: 0,
    intensity: 0
  });
  const [comment, setComment] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (ratings.overall === 0) {
      toast.error('Please provide an overall rating');
      return;
    }
    
    setLoading(true);
    try {
      await axios.post(`${API}/reviews`, {
        strain_id: strainId,
        overall_rating: ratings.overall,
        dryness_rating: ratings.dryness || 3,
        smoothness_rating: ratings.smoothness || 3,
        effect_intensity: ratings.intensity || 3,
        comment
      });
      toast.success('Review submitted! Thanks for contributing.');
      onSuccess?.();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to submit review');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="text-center py-6 text-neutral-500">
        Sign in to leave a review
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6" data-testid="review-form">
      <div className="text-center mb-4">
        <h3 className="font-cinzel text-lg font-bold text-deep-olive">
          Review {strainName}
        </h3>
        <p className="text-sm text-neutral-500">Share your experience with the community</p>
      </div>

      <RatingInput
        label="Overall Rating"
        icon={Star}
        value={ratings.overall}
        onChange={(v) => setRatings({ ...ratings, overall: v })}
        description="Your overall impression of this strain"
      />

      <RatingInput
        label="Dryness Quality"
        icon={Droplet}
        value={ratings.dryness}
        onChange={(v) => setRatings({ ...ratings, dryness: v })}
        description="1 = Too dry/crumbly, 5 = Perfect cure"
      />

      <RatingInput
        label="Smoke Smoothness"
        icon={Wind}
        value={ratings.smoothness}
        onChange={(v) => setRatings({ ...ratings, smoothness: v })}
        description="1 = Harsh, 5 = Very smooth"
      />

      <RatingInput
        label="Effect Intensity"
        icon={Zap}
        value={ratings.intensity}
        onChange={(v) => setRatings({ ...ratings, intensity: v })}
        description="1 = Mild, 5 = Very strong"
      />

      <div>
        <label className="block text-sm font-medium text-deep-olive mb-2">
          Additional Notes (Optional)
        </label>
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          maxLength={500}
          placeholder="Share specific observations about this strain..."
          className="w-full px-4 py-3 bg-cream border border-deep-olive/20 rounded-xl text-deep-olive placeholder-neutral-400 focus:outline-none focus:border-amber resize-none"
          data-testid="review-comment"
        />
        <p className="text-xs text-neutral-500 mt-1">{comment.length}/500 characters</p>
      </div>

      <div className="flex gap-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-3 bg-sage-light/30 text-deep-olive rounded-xl font-medium hover:bg-sage-light/50 transition-colors"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={loading || ratings.overall === 0}
          className="flex-1 py-3 bg-deep-moss text-cream rounded-xl font-medium hover:bg-deep-olive transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          data-testid="submit-review-btn"
        >
          {loading && <Loader2 className="w-5 h-5 animate-spin" />}
          Submit Review
        </button>
      </div>
    </form>
  );
};

export const ReviewList = ({ reviews, stats }) => {
  if (!reviews || reviews.length === 0) {
    return (
      <div className="text-center py-8 text-neutral-500">
        No reviews yet. Be the first to share your experience!
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Summary */}
      {stats && stats.count > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-sage-light/20 rounded-xl">
          <div className="text-center">
            <div className="text-2xl font-bold text-amber">{stats.avg_overall}</div>
            <div className="text-xs text-neutral-500">Overall</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-deep-olive">{stats.avg_dryness}</div>
            <div className="text-xs text-neutral-500">Dryness</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-deep-olive">{stats.avg_smoothness}</div>
            <div className="text-xs text-neutral-500">Smoothness</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-deep-olive">{stats.avg_intensity}</div>
            <div className="text-xs text-neutral-500">Intensity</div>
          </div>
        </div>
      )}

      {/* Reviews */}
      <div className="space-y-4">
        {reviews.map((review) => (
          <div key={review.id} className="p-4 bg-cream/50 border border-deep-olive/10 rounded-xl">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-deep-moss/20 flex items-center justify-center">
                  <span className="text-sm font-bold text-deep-moss">
                    {review.username?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <span className="font-medium text-deep-olive">{review.username}</span>
              </div>
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-4 h-4 ${i < review.overall_rating ? 'fill-amber text-amber' : 'text-sage-light'}`}
                  />
                ))}
              </div>
            </div>

            {review.comment && (
              <p className="text-sm text-neutral-600 mb-3">{review.comment}</p>
            )}

            <div className="flex gap-4 text-xs text-neutral-500">
              <span>Dryness: {review.dryness_rating}/5</span>
              <span>Smooth: {review.smoothness_rating}/5</span>
              <span>Intensity: {review.effect_intensity}/5</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
