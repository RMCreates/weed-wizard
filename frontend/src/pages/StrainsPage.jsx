import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Search, Filter, X, Star, Leaf, ChevronDown } from "lucide-react";
import { API } from "@/App";

export const StrainsPage = () => {
  const [strains, setStrains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    type: "",
    grower: "",
    effects: "",
    minThc: "",
    maxThc: ""
  });
  const [showFilters, setShowFilters] = useState(false);
  const [metadata, setMetadata] = useState({ growers: [], effects: [], types: [] });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [strainsRes, growersRes, effectsRes, typesRes] = await Promise.all([
          axios.get(`${API}/strains`),
          axios.get(`${API}/metadata/growers`),
          axios.get(`${API}/metadata/effects`),
          axios.get(`${API}/metadata/types`)
        ]);
        setStrains(strainsRes.data);
        setMetadata({
          growers: growersRes.data.growers,
          effects: effectsRes.data.effects,
          types: typesRes.data.types
        });
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredStrains = useMemo(() => {
    return strains.filter(strain => {
      // Search filter
      if (searchQuery && !strain.name.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }
      // Type filter
      if (filters.type && !strain.strain_type?.toLowerCase().includes(filters.type.toLowerCase())) {
        return false;
      }
      // Grower filter
      if (filters.grower && !strain.grower?.toLowerCase().includes(filters.grower.toLowerCase())) {
        return false;
      }
      // Effects filter
      if (filters.effects && !strain.effects?.toLowerCase().includes(filters.effects.toLowerCase())) {
        return false;
      }
      // THC filters
      if (filters.minThc || filters.maxThc) {
        const thcMatch = strain.thc_cbd?.match(/(\d+)/);
        const thcValue = thcMatch ? parseInt(thcMatch[1]) : 0;
        if (filters.minThc && thcValue < parseInt(filters.minThc)) return false;
        if (filters.maxThc && thcValue > parseInt(filters.maxThc)) return false;
      }
      return true;
    });
  }, [strains, searchQuery, filters]);

  const clearFilters = () => {
    setFilters({ type: "", grower: "", effects: "", minThc: "", maxThc: "" });
    setSearchQuery("");
  };

  const hasActiveFilters = searchQuery || Object.values(filters).some(v => v);

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating || 0);
    for (let i = 0; i < 5; i++) {
      stars.push(
        <Star
          key={i}
          className={`w-3 h-3 ${i < fullStars ? 'fill-amber-500 text-amber-500' : 'text-neutral-600'}`}
        />
      );
    }
    return stars;
  };

  return (
    <div className="min-h-screen py-8" data-testid="strains-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-cinzel text-3xl sm:text-4xl font-bold text-white mb-2">
            Weed <span className="text-yellow-400">Strains</span>
          </h1>
          <p className="font-manrope text-neutral-400">
            Explore all official strains from the licensed growers
          </p>
        </div>

        {/* Search and Filter Bar */}
        <div className="glass rounded-2xl p-4 mb-8">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-500" />
              <input
                type="text"
                placeholder="Search strains..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-neutral-800/50 border border-white/10 rounded-xl text-white placeholder-neutral-500 focus:outline-none focus:border-yellow-500/50 focus:ring-1 focus:ring-yellow-500/50 transition-colors"
                data-testid="search-input"
              />
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
                showFilters || hasActiveFilters
                  ? 'bg-yellow-400 text-black'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
              data-testid="filter-toggle-btn"
            >
              <Filter className="w-5 h-5" />
              <span>Filters</span>
              {hasActiveFilters && (
                <span className="w-5 h-5 bg-black/20 rounded-full text-xs flex items-center justify-center">
                  {Object.values(filters).filter(v => v).length + (searchQuery ? 1 : 0)}
                </span>
              )}
            </button>
          </div>

          {/* Filter Panel */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-white/10 animate-fade-in">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                {/* Type Filter */}
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Type</label>
                  <select
                    value={filters.type}
                    onChange={(e) => setFilters({ ...filters, type: e.target.value })}
                    className="w-full px-4 py-2 bg-neutral-800/50 border border-white/10 rounded-lg text-white focus:outline-none focus:border-yellow-500/50"
                    data-testid="filter-type"
                  >
                    <option value="">All Types</option>
                    {metadata.types.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>

                {/* Grower Filter */}
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Grower</label>
                  <select
                    value={filters.grower}
                    onChange={(e) => setFilters({ ...filters, grower: e.target.value })}
                    className="w-full px-4 py-2 bg-neutral-800/50 border border-white/10 rounded-lg text-white focus:outline-none focus:border-yellow-500/50"
                    data-testid="filter-grower"
                  >
                    <option value="">All Growers</option>
                    {metadata.growers.map(grower => (
                      <option key={grower} value={grower}>{grower}</option>
                    ))}
                  </select>
                </div>

                {/* Effects Filter */}
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Effects</label>
                  <select
                    value={filters.effects}
                    onChange={(e) => setFilters({ ...filters, effects: e.target.value })}
                    className="w-full px-4 py-2 bg-neutral-800/50 border border-white/10 rounded-lg text-white focus:outline-none focus:border-yellow-500/50"
                    data-testid="filter-effects"
                  >
                    <option value="">All Effects</option>
                    {metadata.effects.map(effect => (
                      <option key={effect} value={effect}>{effect}</option>
                    ))}
                  </select>
                </div>

                {/* Min THC */}
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Min THC %</label>
                  <input
                    type="number"
                    min="0"
                    max="35"
                    value={filters.minThc}
                    onChange={(e) => setFilters({ ...filters, minThc: e.target.value })}
                    placeholder="0"
                    className="w-full px-4 py-2 bg-neutral-800/50 border border-white/10 rounded-lg text-white focus:outline-none focus:border-yellow-500/50"
                    data-testid="filter-min-thc"
                  />
                </div>

                {/* Max THC */}
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Max THC %</label>
                  <input
                    type="number"
                    min="0"
                    max="35"
                    value={filters.maxThc}
                    onChange={(e) => setFilters({ ...filters, maxThc: e.target.value })}
                    placeholder="35"
                    className="w-full px-4 py-2 bg-neutral-800/50 border border-white/10 rounded-lg text-white focus:outline-none focus:border-yellow-500/50"
                    data-testid="filter-max-thc"
                  />
                </div>
              </div>

              {hasActiveFilters && (
                <button
                  onClick={clearFilters}
                  className="mt-4 flex items-center gap-2 text-neutral-400 hover:text-white transition-colors text-sm"
                  data-testid="clear-filters-btn"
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
          Showing <span className="text-white font-medium">{filteredStrains.length}</span> strains
        </div>

        {/* Strains Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="glass rounded-2xl h-80 animate-pulse" />
            ))}
          </div>
        ) : filteredStrains.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 stagger-children">
            {filteredStrains.map((strain, i) => (
              <Link
                key={strain.id}
                to={`/strains/${strain.id}`}
                className="group glass rounded-2xl overflow-hidden card-hover"
                data-testid={`strain-card-${i}`}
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
                    {strain.rating && (
                      <div className="flex items-center gap-1 mb-2">
                        {renderStars(strain.rating)}
                        <span className="text-xs text-neutral-400 ml-1">{strain.rating}</span>
                      </div>
                    )}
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
                  {strain.effects && (
                    <p className="mt-3 text-sm text-neutral-500 truncate">
                      {strain.effects}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <Leaf className="w-16 h-16 text-neutral-600 mx-auto mb-4" />
            <h3 className="font-cinzel text-xl font-bold text-white mb-2">No strains found</h3>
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
