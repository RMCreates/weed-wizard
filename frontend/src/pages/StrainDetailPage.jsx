import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { ArrowLeft, Star, Leaf, User, MapPin, Heart, MessageSquare } from "lucide-react";
import { API } from "@/App";
import { useAuth } from "@/context/AuthContext";
import { ReviewForm, ReviewList } from "@/components/ReviewComponents";

export const StrainDetailPage = ({ onOpenAuth }) => {
  const { id } = useParams();
  const { user, isAuthenticated, toggleFavorite } = useAuth();
  const [strain, setStrain] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [reviewStats, setReviewStats] = useState(null);
  const [showReviewForm, setShowReviewForm] = useState(false);

  const isFavorite = user?.favorite_strains?.includes(id);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [strainRes, reviewsRes] = await Promise.all([
          axios.get(`${API}/strains/${id}`),
          axios.get(`${API}/reviews/${id}`)
        ]);
        setStrain(strainRes.data);
        setReviews(reviewsRes.data.reviews);
        setReviewStats(reviewsRes.data.stats);
      } catch (err) {
        setError("Strain not found");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleFavorite = async () => {
    if (!isAuthenticated) {
      onOpenAuth?.();
      return;
    }
    await toggleFavorite(id);
  };

  const handleReviewSuccess = async () => {
    setShowReviewForm(false);
    const reviewsRes = await axios.get(`${API}/reviews/${id}`);
    setReviews(reviewsRes.data.reviews);
    setReviewStats(reviewsRes.data.stats);
  };

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating || 0);
    const hasHalf = (rating || 0) % 1 >= 0.5;
    
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<Star key={i} className="w-5 h-5 fill-amber text-amber" />);
      } else if (i === fullStars && hasHalf) {
        stars.push(<Star key={i} className="w-5 h-5 fill-amber/50 text-amber" />);
      } else {
        stars.push(<Star key={i} className="w-5 h-5 text-sage-light" />);
      }
    }
    return stars;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-amber border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !strain) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <Leaf className="w-16 h-16 text-sage-light mb-4" />
        <h2 className="font-cinzel text-2xl font-bold text-deep-olive mb-2">Strain Not Found</h2>
        <Link to="/strains" className="text-amber hover:underline">
          Back to Strains
        </Link>
      </div>
    );
  }

  const effects = strain.effects?.split(/[·•,|]/).map(e => e.trim()).filter(Boolean) || [];

  return (
    <div className="min-h-screen bg-cream" data-testid="strain-detail-page">
      {/* Hero Section */}
      <div className="relative h-[40vh] min-h-[300px]">
        <div className="absolute inset-0">
          <img
            src={strain.image_url || "https://images.unsplash.com/photo-1677080602378-3a35330c098a?w=1200"}
            alt={strain.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = "https://images.unsplash.com/photo-1677080602378-3a35330c098a?w=1200";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-cream via-cream/60 to-transparent" />
        </div>

        {/* Back Button */}
        <div className="absolute top-4 left-4 z-10">
          <Link
            to="/strains"
            className="flex items-center gap-2 px-4 py-2 glass rounded-full text-deep-olive hover:text-amber transition-colors"
            data-testid="back-to-strains"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Link>
        </div>

        {/* Favorite Button */}
        <div className="absolute top-4 right-4 z-10">
          <button
            onClick={handleFavorite}
            className={`flex items-center gap-2 px-4 py-2 glass rounded-full transition-colors ${
              isFavorite ? 'text-red-500' : 'text-deep-olive hover:text-red-500'
            }`}
            data-testid="favorite-btn"
          >
            <Heart className={`w-5 h-5 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Strain Name Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-3 mb-4">
              <span className={`px-4 py-1.5 rounded-full text-sm font-medium ${
                strain.strain_type?.toLowerCase().includes('sativa')
                  ? 'bg-deep-moss/20 text-deep-moss border border-deep-moss/30'
                  : strain.strain_type?.toLowerCase().includes('indica')
                  ? 'bg-purple-100 text-purple-700 border border-purple-200'
                  : 'bg-amber/20 text-amber border border-amber/30'
              }`}>
                {strain.strain_type}
              </span>
              {strain.thc_cbd && (
                <span className="px-4 py-1.5 rounded-full text-sm font-medium bg-deep-olive/10 text-deep-olive border border-deep-olive/20">
                  {strain.thc_cbd}
                </span>
              )}
            </div>
            <h1 className="font-cinzel text-4xl sm:text-5xl font-bold text-deep-olive mb-4">
              {strain.name}
            </h1>
            {strain.rating && (
              <div className="flex items-center gap-2">
                {renderStars(strain.rating)}
                <span className="text-deep-olive font-medium ml-2">{strain.rating} / 5</span>
                <span className="text-neutral-500 text-sm">(Wizard's Rating)</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Wizard's Thoughts */}
            {strain.wizards_thoughts && (
              <div className="glass rounded-2xl p-6">
                <h2 className="font-cinzel text-xl font-bold text-amber mb-4">
                  Wizard's Thoughts
                </h2>
                <p className="font-manrope text-deep-olive/80 leading-relaxed">
                  {strain.wizards_thoughts}
                </p>
              </div>
            )}

            {/* Effects */}
            {effects.length > 0 && (
              <div className="glass rounded-2xl p-6">
                <h2 className="font-cinzel text-xl font-bold text-deep-olive mb-4">Effects</h2>
                <div className="flex flex-wrap gap-3">
                  {effects.map((effect, i) => (
                    <span
                      key={i}
                      className="px-4 py-2 rounded-full bg-sage-light/40 text-deep-olive border border-deep-olive/10 font-medium"
                    >
                      {effect}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Genetics */}
            {strain.crossings && (
              <div className="glass rounded-2xl p-6">
                <h2 className="font-cinzel text-xl font-bold text-deep-olive mb-4">Genetics</h2>
                <p className="font-manrope text-deep-olive/80">
                  {strain.crossings}
                </p>
              </div>
            )}

            {/* Reviews Section */}
            <div className="glass rounded-2xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-cinzel text-xl font-bold text-deep-olive flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-amber" />
                  Community Reviews
                  {reviewStats?.count > 0 && (
                    <span className="text-sm font-normal text-neutral-500">
                      ({reviewStats.count})
                    </span>
                  )}
                </h2>
                {isAuthenticated && !showReviewForm && (
                  <button
                    onClick={() => setShowReviewForm(true)}
                    className="px-4 py-2 bg-deep-moss text-cream rounded-full text-sm font-medium hover:bg-deep-olive transition-colors"
                    data-testid="write-review-btn"
                  >
                    Write Review
                  </button>
                )}
                {!isAuthenticated && (
                  <button
                    onClick={onOpenAuth}
                    className="px-4 py-2 border border-deep-olive/20 text-deep-olive rounded-full text-sm font-medium hover:bg-sage-light/20 transition-colors"
                  >
                    Sign in to Review
                  </button>
                )}
              </div>

              {showReviewForm ? (
                <ReviewForm
                  strainId={id}
                  strainName={strain.name}
                  onSuccess={handleReviewSuccess}
                  onCancel={() => setShowReviewForm(false)}
                />
              ) : (
                <ReviewList reviews={reviews} stats={reviewStats} />
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Grower Info */}
            <div className="glass rounded-2xl p-6">
              <h3 className="font-cinzel text-lg font-bold text-deep-olive mb-4">Grower</h3>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-deep-moss/20 flex items-center justify-center">
                  <User className="w-6 h-6 text-deep-moss" />
                </div>
                <div>
                  <p className="font-medium text-deep-olive">{strain.grower}</p>
                  <p className="text-sm text-neutral-500">Licensed Grower</p>
                </div>
              </div>
            </div>

            {/* Availability */}
            {strain.availability && (
              <div className="glass rounded-2xl p-6">
                <h3 className="font-cinzel text-lg font-bold text-deep-olive mb-4">Availability</h3>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-deep-moss/20 flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-deep-moss" />
                  </div>
                  <div>
                    <p className="font-medium text-deep-olive">{strain.availability}</p>
                    <p className="text-sm text-neutral-500">Where to find</p>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Stats */}
            <div className="glass rounded-2xl p-6">
              <h3 className="font-cinzel text-lg font-bold text-deep-olive mb-4">Quick Stats</h3>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Type</span>
                  <span className="text-deep-olive font-medium">{strain.strain_type}</span>
                </div>
                {strain.thc_cbd && (
                  <div className="flex justify-between">
                    <span className="text-neutral-500">THC/CBD</span>
                    <span className="text-deep-olive font-medium">{strain.thc_cbd}</span>
                  </div>
                )}
                {strain.rating && (
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Wizard's Rating</span>
                    <span className="text-amber font-medium">{strain.rating} / 5</span>
                  </div>
                )}
                {reviewStats?.avg_overall > 0 && (
                  <div className="flex justify-between">
                    <span className="text-neutral-500">Community Rating</span>
                    <span className="text-deep-moss font-medium">{reviewStats.avg_overall} / 5</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
