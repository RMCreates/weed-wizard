import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Search, Filter, X, Sparkles } from "lucide-react";
import { API } from "@/App";

export const HashPage = () => {
  const [hashProducts, setHashProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({ grower: "", consistency: "" });
  const [showFilters, setShowFilters] = useState(false);
  const [metadata, setMetadata] = useState({ growers: [], consistencies: [] });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [hashRes, growersRes] = await Promise.all([
          axios.get(`${API}/hash`),
          axios.get(`${API}/metadata/growers`)
        ]);
        setHashProducts(hashRes.data);
        
        // Get unique consistencies
        const consistencies = [...new Set(hashRes.data.map(h => h.consistency).filter(Boolean))];
        setMetadata({
          growers: growersRes.data.growers,
          consistencies
        });
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredHash = useMemo(() => {
    return hashProducts.filter(hash => {
      if (searchQuery && !hash.title.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      if (filters.grower && !hash.grower?.toLowerCase().includes(filters.grower.toLowerCase())) {
        return false;
      }
      if (filters.consistency && !hash.consistency?.toLowerCase().includes(filters.consistency.toLowerCase())) {
        return false;
      }
      return true;
    });
  }, [hashProducts, searchQuery, filters]);

  const clearFilters = () => {
    setFilters({ grower: "", consistency: "" });
    setSearchQuery("");
  };

  const hasActiveFilters = searchQuery || Object.values(filters).some(v => v);

  return (
    <div className="min-h-screen py-8" data-testid="hash-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-cinzel text-3xl sm:text-4xl font-bold text-white mb-2">
            Hash <span className="text-yellow-400">Products</span>
          </h1>
          <p className="font-manrope text-neutral-400">
            Explore premium hash from licensed growers
          </p>
        </div>

        {/* Search and Filter Bar */}
        <div className="glass rounded-2xl p-4 mb-8">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-500" />
              <input
                type="text"
                placeholder="Search hash products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-neutral-800/50 border border-white/10 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-yellow-500/50 focus:ring-1 focus:ring-yellow-500/50 transition-colors"
                data-testid="hash-search-input"
              />
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
                showFilters || hasActiveFilters
                  ? 'bg-yellow-400 text-black'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
              data-testid="hash-filter-toggle-btn"
            >
              <Filter className="w-5 h-5" />
              <span>Filters</span>
            </button>
          </div>

          {showFilters && (
            <div className="mt-4 pt-4 border-t border-white/10 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Grower</label>
                  <select
                    value={filters.grower}
                    onChange={(e) => setFilters({ ...filters, grower: e.target.value })}
                    className="w-full px-4 py-2 bg-neutral-800/50 border border-white/10 rounded-lg text-white focus:outline-none focus:border-yellow-500/50"
                    data-testid="hash-filter-grower"
                  >
                    <option value="">All Growers</option>
                    {metadata.growers.map(grower => (
                      <option key={grower} value={grower}>{grower}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Consistency</label>
                  <select
                    value={filters.consistency}
                    onChange={(e) => setFilters({ ...filters, consistency: e.target.value })}
                    className="w-full px-4 py-2 bg-neutral-800/50 border border-white/10 rounded-lg text-white focus:outline-none focus:border-yellow-500/50"
                    data-testid="hash-filter-consistency"
                  >
                    <option value="">All Consistencies</option>
                    {metadata.consistencies.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="mt-4 flex items-center gap-2 text-neutral-400 hover:text-white transition-colors text-sm"
                  data-testid="hash-clear-filters-btn"
                >
                  <X className="w-4 h-4" />
                  Clear all filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-6 text-neutral-400 font-manrope">
          Showing <span className="text-white font-medium">{filteredHash.length}</span> hash products
        </div>

        {/* Hash Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="glass rounded-2xl h-80 animate-pulse" />
            ))}
          </div>
        ) : filteredHash.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 stagger-children">
            {filteredHash.map((hash, i) => (
              <Link
                key={hash.id}
                to={`/hash/${hash.id}`}
                className="group glass rounded-2xl overflow-hidden card-hover"
                data-testid={`hash-card-${i}`}
              >
                <div className="aspect-video relative overflow-hidden">
                  <img
                    src={hash.image_url || "https://images.unsplash.com/photo-1610549144594-153ea3719ef2?w=400"}
                    alt={hash.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => {
                      e.target.src = "https://images.unsplash.com/photo-1610549144594-153ea3719ef2?w=400";
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                </div>
                <div className="p-5">
                  <h3 className="font-cinzel text-xl font-bold text-white mb-2 truncate">
                    {hash.title}
                  </h3>
                  <p className="font-manrope text-sm text-neutral-400 mb-3">
                    {hash.grower}
                  </p>
                  <div className="flex items-center gap-2 flex-wrap">
                    {hash.consistency && (
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-amber-500/20 text-amber-400">
                        {hash.consistency.split(' ').slice(0, 2).join(' ')}
                      </span>
                    )}
                    {hash.thc_percent && (
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-white/10 text-neutral-300">
                        {hash.thc_percent}
                      </span>
                    )}
                  </div>
                  {hash.description && (
                    <p className="mt-3 text-sm text-neutral-500 line-clamp-2">
                      {hash.description}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <Sparkles className="w-16 h-16 text-neutral-600 mx-auto mb-4" />
            <h3 className="font-cinzel text-xl font-bold text-white mb-2">No hash products found</h3>
            <p className="text-neutral-400 mb-4">Try adjusting your filters</p>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-yellow-400 hover:text-yellow-300 font-medium"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
