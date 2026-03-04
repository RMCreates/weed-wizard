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
        stars.push(<Star key={i} className="w-4 h-4 fill-amber text-amber" />);
      } else if (i === fullStars && hasHalf) {
        stars.push(<Star key={i} className="w-4 h-4 fill-amber/50 text-amber" />);
      } else {
        stars.push(<Star key={i} className="w-4 h-4 text-sage-light" />);
      }
    }
    return stars;
  };

  return (
    <div className="min-h-screen bg-cream" data-testid="home-page">
      {/* Hero Section */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-b from-sage-light/30 via-cream to-cream">
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1758903846648-835704adffde?w=1920&q=80')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }} />
        </div>

        {/* Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-fade-in">
            {/* Wizard Icon */}
            <div className="inline-flex items-center justify-center mb-8">
              <img 
                src="https://customer-assets.emergentagent.com/job_weedwizard-review/artifacts/n6ssgx71__edited%20%282%29.png" 
                alt="Weed Wizard"
                className="h-28 w-auto animate-float"
              />
            </div>

            <h1 className="font-cinzel text-4xl sm:text-6xl lg:text-7xl font-bold mb-6 tracking-tight">
              <span className="text-deep-olive">Cannabis Intelligence</span>
              <br />
              <span className="text-amber">for Groningen</span>
            </h1>

            <p className="font-manrope text-lg sm:text-xl text-deep-olive/70 max-w-2xl mx-auto mb-10 leading-relaxed">
              A structured, data-driven platform for the Dutch Wietexperiment. 
              Verified strain info, AI recommendations, and community insights.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={onOpenChat}
                className="flex items-center gap-3 bg-deep-moss text-cream px-8 py-4 rounded-full font-bold text-lg hover:bg-deep-olive transition-all shadow-lg"
                data-testid="hero-ask-wizard-btn"
              >
                <Sparkles className="w-5 h-5" />
                Get Recommendations
              </button>
              <Link
                to="/strains"
                className="flex items-center gap-3 bg-cream text-deep-olive px-8 py-4 rounded-full font-bold text-lg hover:bg-sage-light/30 transition-all border border-deep-olive/20"
                data-testid="hero-explore-btn"
              >
                <Leaf className="w-5 h-5" />
                Explore Database
              </Link>
            </div>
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
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-deep-moss/10 mb-4">
                  <stat.icon className="w-6 h-6 text-deep-moss" />
                </div>
                <div className="font-cinzel text-4xl font-bold text-amber mb-2">
                  {loading ? "..." : stat.value}
                </div>
                <div className="font-manrope text-deep-olive/70">{stat.label}</div>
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
              <h2 className="font-cinzel text-3xl sm:text-4xl font-bold text-deep-olive mb-2">
                Top Rated <span className="text-amber">Strains</span>
              </h2>
              <p className="font-manrope text-deep-olive/60">Highest rated by the Wizard</p>
            </div>
            <Link
              to="/strains"
              className="hidden sm:flex items-center gap-2 text-amber hover:text-deep-olive font-medium transition-colors"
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
                    <div className="absolute inset-0 bg-gradient-to-t from-deep-olive/80 via-transparent to-transparent" />
                    <div className="absolute bottom-4 left-4 right-4">
                      <div className="flex items-center gap-1 mb-2">
                        {renderStars(strain.rating)}
                      </div>
                      <h3 className="font-cinzel text-lg font-bold text-cream truncate">
                        {strain.name}
                      </h3>
                      <p className="font-manrope text-sm text-cream/70">
                        {strain.grower}
                      </p>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        strain.strain_type?.toLowerCase().includes('sativa')
                          ? 'bg-deep-moss/20 text-deep-moss'
                          : strain.strain_type?.toLowerCase().includes('indica')
                          ? 'bg-purple-100 text-purple-700'
                          : 'bg-amber/20 text-amber'
                      }`}>
                        {strain.strain_type}
                      </span>
                      {strain.thc_cbd && (
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-deep-olive/10 text-deep-olive">
                          {strain.thc_cbd.split('|')[0].trim()}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-deep-olive/60">
                No strains found. Add some in the Admin panel!
              </div>
            )}
          </div>

          <Link
            to="/strains"
            className="sm:hidden flex items-center justify-center gap-2 mt-8 text-amber hover:text-deep-olive font-medium transition-colors"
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
            <div className="relative z-10">
              <h2 className="font-cinzel text-3xl sm:text-4xl font-bold text-deep-olive mb-4">
                Not Sure Where to Start?
              </h2>
              <p className="font-manrope text-lg text-deep-olive/70 max-w-xl mx-auto mb-8">
                Our AI-powered recommendation engine helps match strains to your preferences. 
                Think of it as a cannabis sommelier. 🌿
              </p>
              <button
                onClick={onOpenChat}
                className="inline-flex items-center gap-3 bg-deep-moss text-cream px-8 py-4 rounded-full font-bold text-lg hover:bg-deep-olive transition-all"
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
      <footer className="py-12 border-t border-deep-olive/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <img 
              src="https://customer-assets.emergentagent.com/job_weedwizard-review/artifacts/n6ssgx71__edited%20%282%29.png" 
              alt="Weed Wizard"
              className="h-16 w-auto"
            />
            <p className="font-manrope text-sm text-deep-olive/50">
              Cannabis intelligence for the Dutch Wietexperiment in Groningen
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};
