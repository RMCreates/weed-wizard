import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Wand2, Sparkles, Leaf, ChevronRight, Star, ArrowRight } from "lucide-react";
import { API } from "@/App";

export const HomePage = ({ onOpenChat }) => {
  const [stats, setStats] = useState({ total_strains: 0, total_hash: 0, total_growers: 0 });
  const [featuredStrains, setFeaturedStrains] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, strainsRes] = await Promise.all([
          axios.get(`${API}/stats`),
          axios.get(`${API}/strains?status=PUBLISHED`)
        ]);
        setStats(statsRes.data);
        // Get top rated strains as featured
        const sorted = strainsRes.data
          .filter(s => s.rating)
          .sort((a, b) => (b.rating || 0) - (a.rating || 0))
          .slice(0, 4);
        setFeaturedStrains(sorted);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating || 0);
    const hasHalf = (rating || 0) % 1 >= 0.5;
    
    for (let i = 0; i < 5; i++) {
      if (i < fullStars) {
        stars.push(<Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />);
      } else if (i === fullStars && hasHalf) {
        stars.push(<Star key={i} className="w-4 h-4 fill-amber-500/50 text-amber-500" />);
      } else {
        stars.push(<Star key={i} className="w-4 h-4 text-neutral-600" />);
      }
    }
    return stars;
  };

  return (
    <div className="min-h-screen" data-testid="home-page">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-950 via-neutral-900 to-[#0A0A0A]">
          <div className="absolute inset-0 opacity-20" style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1758903846648-835704adffde?w=1920&q=80')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A] via-transparent to-transparent" />
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-fade-in">
            {/* Wizard Icon */}
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-yellow-400/20 mb-8 animate-float glow-gold">
              <Wand2 className="w-10 h-10 text-yellow-400" />
            </div>

            <h1 className="font-cinzel text-4xl sm:text-6xl lg:text-7xl font-bold mb-6 tracking-tight">
              <span className="text-white">Discover Every</span>
              <br />
              <span className="text-yellow-400 text-glow-gold">Strain</span>
            </h1>

            <p className="font-manrope text-lg sm:text-xl text-neutral-400 max-w-2xl mx-auto mb-10 leading-relaxed">
              Your magical guide to the Dutch Wietexperiment in Groningen. 
              Verified strain info, licensed growers, and AI-powered recommendations.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={onOpenChat}
                className="flex items-center gap-3 bg-yellow-400 text-black px-8 py-4 rounded-full font-bold text-lg hover:bg-yellow-500 transition-all shadow-lg hover:shadow-yellow-400/30 glow-gold"
                data-testid="hero-ask-wizard-btn"
              >
                <Sparkles className="w-5 h-5" />
                Ask the Wizard
              </button>
              <Link
                to="/strains"
                className="flex items-center gap-3 bg-white/10 text-white px-8 py-4 rounded-full font-bold text-lg hover:bg-white/20 transition-all backdrop-blur-sm border border-white/10"
                data-testid="hero-explore-btn"
              >
                <Leaf className="w-5 h-5" />
                Explore Strains
              </Link>
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 rounded-full border-2 border-white/20 flex items-start justify-center p-2">
            <div className="w-1 h-2 bg-white/40 rounded-full" />
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { value: stats.total_strains, label: "Verified Strains", icon: Leaf },
              { value: stats.total_hash, label: "Hash Products", icon: Sparkles },
              { value: stats.total_growers, label: "Licensed Growers", icon: Star }
            ].map((stat, i) => (
              <div
                key={i}
                className="glass rounded-2xl p-8 text-center card-hover"
                data-testid={`stat-card-${i}`}
              >
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-yellow-400/10 mb-4">
                  <stat.icon className="w-6 h-6 text-yellow-400" />
                </div>
                <div className="font-cinzel text-4xl font-bold text-yellow-400 mb-2">
                  {loading ? "..." : stat.value}
                </div>
                <div className="font-manrope text-neutral-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Strains */}
      <section className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 className="font-cinzel text-3xl sm:text-4xl font-bold text-white mb-2">
                Top Rated <span className="text-yellow-400">Strains</span>
              </h2>
              <p className="font-manrope text-neutral-400">Highest rated by the Wizard</p>
            </div>
            <Link
              to="/strains"
              className="hidden sm:flex items-center gap-2 text-yellow-400 hover:text-yellow-300 font-medium transition-colors"
              data-testid="view-all-strains-link"
            >
              View All
              <ChevronRight className="w-5 h-5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 stagger-children">
            {loading ? (
              [...Array(4)].map((_, i) => (
                <div key={i} className="glass rounded-2xl h-80 animate-pulse" />
              ))
            ) : featuredStrains.length > 0 ? (
              featuredStrains.map((strain, i) => (
                <Link
                  key={strain.id}
                  to={`/strains/${strain.id}`}
                  className="group glass rounded-2xl overflow-hidden card-hover"
                  data-testid={`featured-strain-${i}`}
                >
                  <div className="aspect-square relative overflow-hidden">
                    <img
                      src={strain.image_url || "https://images.unsplash.com/photo-1677080602378-3a35330c098a?w=400"}
                      alt={strain.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      onError={(e) => {
                        e.target.src = "https://images.unsplash.com/photo-1677080602378-3a35330c098a?w=400";
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4">
                      <div className="flex items-center gap-1 mb-2">
                        {renderStars(strain.rating)}
                      </div>
                      <h3 className="font-cinzel text-lg font-bold text-white truncate">
                        {strain.name}
                      </h3>
                      <p className="font-manrope text-sm text-neutral-400">
                        {strain.grower}
                      </p>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        strain.strain_type?.toLowerCase().includes('sativa')
                          ? 'bg-green-500/20 text-green-400'
                          : strain.strain_type?.toLowerCase().includes('indica')
                          ? 'bg-purple-500/20 text-purple-400'
                          : 'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {strain.strain_type}
                      </span>
                      {strain.thc_cbd && (
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/10 text-neutral-300">
                          {strain.thc_cbd.split('|')[0].trim()}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-neutral-400">
                No strains found. Add some in the Admin panel!
              </div>
            )}
          </div>

          <Link
            to="/strains"
            className="sm:hidden flex items-center justify-center gap-2 mt-8 text-yellow-400 hover:text-yellow-300 font-medium transition-colors"
          >
            View All Strains
            <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="glass rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-10" style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1566222397602-39b07e1bea3f?w=1920&q=80')`,
              backgroundSize: 'cover',
              backgroundPosition: 'center'
            }} />
            <div className="relative z-10">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-yellow-400/20 mb-6 animate-pulse-glow">
                <Wand2 className="w-8 h-8 text-yellow-400" />
              </div>
              <h2 className="font-cinzel text-3xl sm:text-4xl font-bold text-white mb-4">
                Not Sure What to Smoke?
              </h2>
              <p className="font-manrope text-lg text-neutral-400 max-w-xl mx-auto mb-8">
                Let the Weed Wizard guide you to your perfect strain based on your mood, 
                preferences, and desired effects.
              </p>
              <button
                onClick={onOpenChat}
                className="inline-flex items-center gap-3 bg-yellow-400 text-black px-8 py-4 rounded-full font-bold text-lg hover:bg-yellow-500 transition-all shadow-lg hover:shadow-yellow-400/30"
                data-testid="cta-ask-wizard-btn"
              >
                <Sparkles className="w-5 h-5" />
                Get Personalized Recommendations
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <img 
              src="https://static.wixstatic.com/media/526a0d_f5319adb72704e7096b39b72763cecb0~mv2.png/v1/fill/w_200,h_50,al_c,q_85,enc_avif,quality_auto/weedwizard_pill_glow_amber.png" 
              alt="Weed Wizard"
              className="h-8 w-auto"
            />
            <p className="font-manrope text-sm text-neutral-500">
              Your guide to the Dutch Wietexperiment in Groningen
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
