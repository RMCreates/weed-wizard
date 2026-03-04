import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { ArrowLeft, Star, Leaf, User, MapPin } from "lucide-react";
import { API } from "@/App";

export const StrainDetailPage = () => {
  const { id } = useParams();
  const [strain, setStrain] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStrain = async () => {
      try {
        const response = await axios.get(`${API}/strains/${id}`);
        setStrain(response.data);
      } catch (err) {
        setError("Strain not found");
      } finally {
        setLoading(false);
      }
    };
    fetchStrain();
  }, [id]);

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating || 0);
    const hasHalf = (rating || 0) % 1 >= 0.5;
    
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<Star key={i} className="w-5 h-5 fill-amber-500 text-amber-500" />);
      } else if (i === fullStars && hasHalf) {
        stars.push(<Star key={i} className="w-5 h-5 fill-amber-500/50 text-amber-500" />);
      } else {
        stars.push(<Star key={i} className="w-5 h-5 text-neutral-600" />);
      }
    }
    return stars;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !strain) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <Leaf className="w-16 h-16 text-neutral-600 mb-4" />
        <h2 className="font-cinzel text-2xl font-bold text-white mb-2">Strain Not Found</h2>
        <Link to="/strains" className="text-yellow-400 hover:text-yellow-300">
          Back to Strains
        </Link>
      </div>
    );
  }

  const effects = strain.effects?.split(/[·•,|]/).map(e => e.trim()).filter(Boolean) || [];

  return (
    <div className="min-h-screen" data-testid="strain-detail-page">
      {/* Hero Section */}
      <div className="relative h-[50vh] min-h-[400px]">
        <div className="absolute inset-0">
          <img
            src={strain.image_url || "https://images.unsplash.com/photo-1677080602378-3a35330c098a?w=1200"}
            alt={strain.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = "https://images.unsplash.com/photo-1677080602378-3a35330c098a?w=1200";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/60 to-transparent" />
        </div>

        {/* Back Button */}
        <div className="absolute top-4 left-4 z-10">
          <Link
            to="/strains"
            className="flex items-center gap-2 px-4 py-2 glass rounded-full text-white hover:text-yellow-400 transition-colors"
            data-testid="back-to-strains"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Link>
        </div>

        {/* Strain Name Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center gap-3 mb-4">
              <span className={`px-4 py-1.5 rounded-full text-sm font-medium ${
                strain.strain_type?.toLowerCase().includes('sativa')
                  ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                  : strain.strain_type?.toLowerCase().includes('indica')
                  ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                  : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
              }`}>
                {strain.strain_type}
              </span>
              {strain.thc_cbd && (
                <span className="px-4 py-1.5 rounded-full text-sm font-medium bg-white/10 text-neutral-300 border border-white/10">
                  {strain.thc_cbd}
                </span>
              )}
            </div>
            <h1 className="font-cinzel text-4xl sm:text-5xl lg:text-6xl font-bold text-white text-glow-gold mb-4">
              {strain.name}
            </h1>
            {strain.rating && (
              <div className="flex items-center gap-2">
                {renderStars(strain.rating)}
                <span className="text-white font-medium ml-2">{strain.rating} / 5</span>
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
                <h2 className="font-cinzel text-xl font-bold text-yellow-400 mb-4">
                  Wizard's Thoughts
                </h2>
                <p className="font-manrope text-neutral-300 leading-relaxed">
                  {strain.wizards_thoughts}
                </p>
              </div>
            )}

            {/* Effects */}
            {effects.length > 0 && (
              <div className="glass rounded-2xl p-6">
                <h2 className="font-cinzel text-xl font-bold text-white mb-4">Effects</h2>
                <div className="flex flex-wrap gap-3">
                  {effects.map((effect, i) => (
                    <span
                      key={i}
                      className="px-4 py-2 rounded-full bg-yellow-400/10 text-yellow-400 border border-yellow-400/20 font-medium"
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
                <h2 className="font-cinzel text-xl font-bold text-white mb-4">Genetics</h2>
                <p className="font-manrope text-neutral-300">
                  {strain.crossings}
                </p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Grower Info */}
            <div className="glass rounded-2xl p-6">
              <h3 className="font-cinzel text-lg font-bold text-white mb-4">Grower</h3>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-yellow-400/20 flex items-center justify-center">
                  <User className="w-6 h-6 text-yellow-400" />
                </div>
                <div>
                  <p className="font-medium text-white">{strain.grower}</p>
                  <p className="text-sm text-neutral-400">Licensed Grower</p>
                </div>
              </div>
            </div>

            {/* Availability */}
            {strain.availability && (
              <div className="glass rounded-2xl p-6">
                <h3 className="font-cinzel text-lg font-bold text-white mb-4">Availability</h3>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-green-400" />
                  </div>
                  <div>
                    <p className="font-medium text-white">{strain.availability}</p>
                    <p className="text-sm text-neutral-400">Where to find</p>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Stats */}
            <div className="glass rounded-2xl p-6">
              <h3 className="font-cinzel text-lg font-bold text-white mb-4">Quick Stats</h3>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-neutral-400">Type</span>
                  <span className="text-white font-medium">{strain.strain_type}</span>
                </div>
                {strain.thc_cbd && (
                  <div className="flex justify-between">
                    <span className="text-neutral-400">THC/CBD</span>
                    <span className="text-white font-medium">{strain.thc_cbd}</span>
                  </div>
                )}
                {strain.rating && (
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Rating</span>
                    <span className="text-yellow-400 font-medium">{strain.rating} / 5</span>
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
