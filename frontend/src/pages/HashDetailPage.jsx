import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { ArrowLeft, Sparkles, User } from "lucide-react";
import { API } from "@/App";

export const HashDetailPage = () => {
  const { id } = useParams();
  const [hash, setHash] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHash = async () => {
      try {
        const response = await axios.get(`${API}/hash/${id}`);
        setHash(response.data);
      } catch (err) {
        setError("Hash product not found");
      } finally {
        setLoading(false);
      }
    };
    fetchHash();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-yellow-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !hash) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <Sparkles className="w-16 h-16 text-neutral-600 mb-4" />
        <h2 className="font-cinzel text-2xl font-bold text-white mb-2">Hash Not Found</h2>
        <Link to="/hash" className="text-yellow-400 hover:text-yellow-300">
          Back to Hash
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen" data-testid="hash-detail-page">
      {/* Hero Section */}
      <div className="relative h-[40vh] min-h-[300px]">
        <div className="absolute inset-0">
          <img
            src={hash.image_url || "https://images.unsplash.com/photo-1610549144594-153ea3719ef2?w=1200"}
            alt={hash.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = "https://images.unsplash.com/photo-1610549144594-153ea3719ef2?w=1200";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-[#0A0A0A]/60 to-transparent" />
        </div>

        {/* Back Button */}
        <div className="absolute top-4 left-4 z-10">
          <Link
            to="/hash"
            className="flex items-center gap-2 px-4 py-2 glass rounded-full text-white hover:text-yellow-400 transition-colors"
            data-testid="back-to-hash"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Link>
        </div>

        {/* Title Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="max-w-7xl mx-auto">
            <h1 className="font-cinzel text-4xl sm:text-5xl font-bold text-white text-glow-gold mb-4">
              {hash.title}
            </h1>
            <div className="flex items-center gap-3">
              {hash.consistency && (
                <span className="px-4 py-1.5 rounded-full text-sm font-medium bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  {hash.consistency.split(' ').slice(0, 3).join(' ')}
                </span>
              )}
              {hash.thc_percent && (
                <span className="px-4 py-1.5 rounded-full text-sm font-medium bg-white/10 text-neutral-300 border border-white/10">
                  {hash.thc_percent}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Description */}
            {hash.description && (
              <div className="glass rounded-2xl p-6">
                <h2 className="font-cinzel text-xl font-bold text-yellow-400 mb-4">
                  Description
                </h2>
                <p className="font-manrope text-neutral-300 leading-relaxed">
                  {hash.description}
                </p>
              </div>
            )}

            {/* Consistency Details */}
            {hash.consistency && (
              <div className="glass rounded-2xl p-6">
                <h2 className="font-cinzel text-xl font-bold text-white mb-4">Consistency</h2>
                <p className="font-manrope text-neutral-300 leading-relaxed">
                  {hash.consistency}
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
                  <p className="font-medium text-white">{hash.grower}</p>
                  <p className="text-sm text-neutral-400">Licensed Grower</p>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="glass rounded-2xl p-6">
              <h3 className="font-cinzel text-lg font-bold text-white mb-4">Details</h3>
              <div className="space-y-4">
                {hash.thc_percent && (
                  <div className="flex justify-between">
                    <span className="text-neutral-400">THC/CBD</span>
                    <span className="text-white font-medium">{hash.thc_percent}</span>
                  </div>
                )}
                {hash.consistency && (
                  <div className="flex justify-between">
                    <span className="text-neutral-400">Type</span>
                    <span className="text-white font-medium">
                      {hash.consistency.split(' ').slice(0, 2).join(' ')}
                    </span>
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
