import { useState, useEffect } from "react";
import { Link, Navigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import { User, Heart, Star, Award, Edit2, Save, Loader2 } from "lucide-react";
import { API } from "@/App";
import { toast } from "sonner";

export const ProfilePage = () => {
  const { user, isAuthenticated, updateProfile, loading: authLoading } = useAuth();
  const [favoriteStrains, setFavoriteStrains] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editData, setEditData] = useState({ username: '', bio: '' });

  useEffect(() => {
    if (user) {
      setEditData({ username: user.username, bio: user.bio || '' });
      fetchFavorites();
    }
  }, [user]);

  const fetchFavorites = async () => {
    if (!user?.favorite_strains?.length) {
      setLoading(false);
      return;
    }
    try {
      const response = await axios.get(`${API}/strains`);
      const favorites = response.data.filter(s => user.favorite_strains.includes(s.id));
      setFavoriteStrains(favorites);
    } catch (error) {
      console.error("Error fetching favorites:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile(editData);
      setEditing(false);
      toast.success("Profile updated!");
    } catch (error) {
      toast.error("Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-amber animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen bg-cream py-8" data-testid="profile-page">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Profile Header */}
        <div className="glass rounded-2xl p-8 mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-deep-moss/20 flex items-center justify-center">
              <User className="w-12 h-12 text-deep-moss" />
            </div>
            
            <div className="flex-1">
              {editing ? (
                <div className="space-y-4">
                  <input
                    type="text"
                    value={editData.username}
                    onChange={(e) => setEditData({ ...editData, username: e.target.value })}
                    className="w-full px-4 py-2 bg-cream border border-deep-olive/20 rounded-xl text-deep-olive font-cinzel text-2xl font-bold focus:outline-none focus:border-amber"
                    data-testid="edit-username"
                  />
                  <textarea
                    value={editData.bio}
                    onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                    placeholder="Tell us about yourself..."
                    rows={2}
                    className="w-full px-4 py-2 bg-cream border border-deep-olive/20 rounded-xl text-deep-olive focus:outline-none focus:border-amber resize-none"
                    data-testid="edit-bio"
                  />
                </div>
              ) : (
                <>
                  <h1 className="font-cinzel text-2xl font-bold text-deep-olive mb-1">
                    {user?.username}
                  </h1>
                  <p className="text-neutral-500 text-sm mb-2">{user?.email}</p>
                  {user?.bio && <p className="text-deep-olive/80">{user.bio}</p>}
                </>
              )}
            </div>

            <div className="flex gap-2">
              {editing ? (
                <>
                  <button
                    onClick={() => setEditing(false)}
                    className="px-4 py-2 border border-deep-olive/20 text-deep-olive rounded-xl hover:bg-sage-light/20"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex items-center gap-2 px-4 py-2 bg-deep-moss text-cream rounded-xl hover:bg-deep-olive disabled:opacity-50"
                    data-testid="save-profile-btn"
                  >
                    {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                    Save
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setEditing(true)}
                  className="flex items-center gap-2 px-4 py-2 border border-deep-olive/20 text-deep-olive rounded-xl hover:bg-sage-light/20"
                  data-testid="edit-profile-btn"
                >
                  <Edit2 className="w-4 h-4" />
                  Edit
                </button>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-8 pt-8 border-t border-deep-olive/10">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-1">
                <Star className="w-5 h-5 text-amber" />
                <span className="text-2xl font-bold text-deep-olive">{user?.credibility_score || 0}</span>
              </div>
              <p className="text-sm text-neutral-500">Credibility</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-1">
                <Heart className="w-5 h-5 text-red-500" />
                <span className="text-2xl font-bold text-deep-olive">{user?.favorite_strains?.length || 0}</span>
              </div>
              <p className="text-sm text-neutral-500">Favorites</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-1">
                <Award className="w-5 h-5 text-deep-moss" />
                <span className="text-2xl font-bold text-deep-olive">{user?.badges?.length || 0}</span>
              </div>
              <p className="text-sm text-neutral-500">Badges</p>
            </div>
          </div>
        </div>

        {/* Favorite Strains */}
        <div className="glass rounded-2xl p-6">
          <h2 className="font-cinzel text-xl font-bold text-deep-olive mb-6 flex items-center gap-2">
            <Heart className="w-5 h-5 text-red-500" />
            Favorite Strains
          </h2>

          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-8 h-8 text-amber animate-spin" />
            </div>
          ) : favoriteStrains.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {favoriteStrains.map((strain) => (
                <Link
                  key={strain.id}
                  to={`/strains/${strain.id}`}
                  className="flex items-center gap-4 p-4 bg-cream/50 border border-deep-olive/10 rounded-xl hover:border-amber/50 transition-colors"
                >
                  <img
                    src={strain.image_url || "https://images.unsplash.com/photo-1677080602378-3a35330c098a?w=100"}
                    alt={strain.name}
                    className="w-16 h-16 rounded-lg object-cover"
                    onError={(e) => {
                      e.target.src = "https://images.unsplash.com/photo-1677080602378-3a35330c098a?w=100";
                    }}
                  />
                  <div>
                    <h3 className="font-medium text-deep-olive">{strain.name}</h3>
                    <p className="text-sm text-neutral-500">{strain.grower}</p>
                    <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs ${
                      strain.strain_type?.toLowerCase().includes('sativa')
                        ? 'bg-deep-moss/20 text-deep-moss'
                        : strain.strain_type?.toLowerCase().includes('indica')
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-amber/20 text-amber'
                    }`}>
                      {strain.strain_type}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Heart className="w-12 h-12 text-sage-light mx-auto mb-3" />
              <p className="text-neutral-500 mb-4">No favorite strains yet</p>
              <Link
                to="/strains"
                className="inline-flex items-center gap-2 px-4 py-2 bg-deep-moss text-cream rounded-full text-sm font-medium hover:bg-deep-olive"
              >
                Explore Strains
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
