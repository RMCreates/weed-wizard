import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import axios from "axios";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, X, Leaf, Sparkles, Save, Loader2, ShieldAlert } from "lucide-react";
import { API } from "@/App";
import { useAuth } from "@/context/AuthContext";

export const AdminPage = () => {
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAdmin, setCheckingAdmin] = useState(true);
  const [activeTab, setActiveTab] = useState("strains");
  const [strains, setStrains] = useState([]);
  const [hashProducts, setHashProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    checkAdminStatus();
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAdmin) {
      fetchData();
    }
  }, [isAdmin]);

  const checkAdminStatus = async () => {
    try {
      const response = await axios.get(`${API}/admin/check`);
      setIsAdmin(response.data.is_admin);
    } catch (error) {
      setIsAdmin(false);
    } finally {
      setCheckingAdmin(false);
    }
  };

  const fetchData = async () => {
    try {
      const [strainsRes, hashRes] = await Promise.all([
        axios.get(`${API}/strains?status=PUBLISHED`),
        axios.get(`${API}/hash?status=PUBLISHED`)
      ]);
      setStrains(strainsRes.data);
      setHashProducts(hashRes.data);
    } catch (error) {
      toast.error("Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setEditItem(null);
    setShowModal(true);
  };

  const handleEdit = (item) => {
    setEditItem(item);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;

    try {
      if (activeTab === "strains") {
        await axios.delete(`${API}/strains/${id}`);
        setStrains(strains.filter((s) => s.id !== id));
      } else {
        await axios.delete(`${API}/hash/${id}`);
        setHashProducts(hashProducts.filter((h) => h.id !== id));
      }
      toast.success("Item deleted successfully");
    } catch (error) {
      toast.error("Failed to delete item");
    }
  };

  const handleSave = async (formData) => {
    setSaving(true);
    try {
      if (activeTab === "strains") {
        if (editItem) {
          const response = await axios.put(`${API}/strains/${editItem.id}`, formData);
          setStrains(strains.map((s) => (s.id === editItem.id ? response.data : s)));
          toast.success("Strain updated successfully");
        } else {
          const response = await axios.post(`${API}/strains`, formData);
          setStrains([...strains, response.data]);
          toast.success("Strain added successfully");
        }
      } else {
        if (editItem) {
          const response = await axios.put(`${API}/hash/${editItem.id}`, formData);
          setHashProducts(hashProducts.map((h) => (h.id === editItem.id ? response.data : h)));
          toast.success("Hash product updated successfully");
        } else {
          const response = await axios.post(`${API}/hash`, formData);
          setHashProducts([...hashProducts, response.data]);
          toast.success("Hash product added successfully");
        }
      }
      setShowModal(false);
    } catch (error) {
      if (error.response?.status === 403) {
        toast.error("Admin access required");
      } else {
        toast.error("Failed to save item");
      }
    } finally {
      setSaving(false);
    }
  };

  // Show loading while checking auth
  if (authLoading || checkingAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream">
        <Loader2 className="w-8 h-8 text-amber animate-spin" />
      </div>
    );
  }

  // Show access denied if not admin
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-cream px-4" data-testid="admin-denied">
        <div className="glass rounded-2xl p-8 text-center max-w-md">
          <ShieldAlert className="w-16 h-16 text-amber mx-auto mb-4" />
          <h2 className="font-cinzel text-2xl font-bold text-deep-olive mb-2">Admin Access Required</h2>
          <p className="text-deep-olive/60 mb-6">
            This section is restricted to administrators only. If you believe you should have access, please contact the site owner.
          </p>
          {!isAuthenticated && (
            <p className="text-sm text-deep-olive/50">
              You need to sign in first to access admin features.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-8" data-testid="admin-page">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-cinzel text-3xl sm:text-4xl font-bold text-white mb-2">
            Admin <span className="text-yellow-400">Panel</span>
          </h1>
          <p className="font-manrope text-neutral-400">
            Manage your strains and hash products
          </p>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => setActiveTab("strains")}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
              activeTab === "strains"
                ? "bg-yellow-400 text-black"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
            data-testid="tab-strains"
          >
            <Leaf className="w-5 h-5" />
            Strains ({strains.length})
          </button>
          <button
            onClick={() => setActiveTab("hash")}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
              activeTab === "hash"
                ? "bg-yellow-400 text-black"
                : "bg-white/10 text-white hover:bg-white/20"
            }`}
            data-testid="tab-hash"
          >
            <Sparkles className="w-5 h-5" />
            Hash ({hashProducts.length})
          </button>
        </div>

        {/* Add Button */}
        <div className="mb-6">
          <button
            onClick={handleAdd}
            className="flex items-center gap-2 px-6 py-3 bg-green-500 text-white rounded-xl font-medium hover:bg-green-600 transition-colors"
            data-testid="add-item-btn"
          >
            <Plus className="w-5 h-5" />
            Add {activeTab === "strains" ? "Strain" : "Hash Product"}
          </button>
        </div>

        {/* Table */}
        <div className="glass rounded-2xl overflow-hidden">
          {loading ? (
            <div className="p-12 text-center">
              <Loader2 className="w-8 h-8 text-yellow-400 animate-spin mx-auto" />
            </div>
          ) : activeTab === "strains" ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-white/5">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-medium text-neutral-400">Image</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-neutral-400">Name</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-neutral-400">Type</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-neutral-400">Grower</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-neutral-400">THC/CBD</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-neutral-400">Rating</th>
                    <th className="px-6 py-4 text-right text-sm font-medium text-neutral-400">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {strains.map((strain, i) => (
                    <tr key={strain.id} className="hover:bg-white/5" data-testid={`strain-row-${i}`}>
                      <td className="px-6 py-4">
                        <img
                          src={strain.image_url || "https://images.unsplash.com/photo-1677080602378-3a35330c098a?w=100"}
                          alt={strain.name}
                          className="w-12 h-12 rounded-lg object-cover"
                          onError={(e) => {
                            e.target.src = "https://images.unsplash.com/photo-1677080602378-3a35330c098a?w=100";
                          }}
                        />
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-medium text-white">{strain.name}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          strain.strain_type?.toLowerCase().includes('sativa')
                            ? 'bg-green-500/20 text-green-400'
                            : strain.strain_type?.toLowerCase().includes('indica')
                            ? 'bg-purple-500/20 text-purple-400'
                            : 'bg-yellow-500/20 text-yellow-400'
                        }`}>
                          {strain.strain_type}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-neutral-300">{strain.grower}</td>
                      <td className="px-6 py-4 text-neutral-300">{strain.thc_cbd || "-"}</td>
                      <td className="px-6 py-4 text-yellow-400">{strain.rating || "-"}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEdit(strain)}
                            className="p-2 text-neutral-400 hover:text-yellow-400 transition-colors"
                            data-testid={`edit-strain-${i}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(strain.id)}
                            className="p-2 text-neutral-400 hover:text-red-400 transition-colors"
                            data-testid={`delete-strain-${i}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {strains.length === 0 && (
                <div className="p-12 text-center text-neutral-400">
                  No strains found. Add your first strain!
                </div>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-white/5">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-medium text-neutral-400">Image</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-neutral-400">Title</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-neutral-400">Grower</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-neutral-400">THC %</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-neutral-400">Consistency</th>
                    <th className="px-6 py-4 text-right text-sm font-medium text-neutral-400">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {hashProducts.map((hash, i) => (
                    <tr key={hash.id} className="hover:bg-white/5" data-testid={`hash-row-${i}`}>
                      <td className="px-6 py-4">
                        <img
                          src={hash.image_url || "https://images.unsplash.com/photo-1610549144594-153ea3719ef2?w=100"}
                          alt={hash.title}
                          className="w-12 h-12 rounded-lg object-cover"
                          onError={(e) => {
                            e.target.src = "https://images.unsplash.com/photo-1610549144594-153ea3719ef2?w=100";
                          }}
                        />
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-medium text-white">{hash.title}</span>
                      </td>
                      <td className="px-6 py-4 text-neutral-300">{hash.grower}</td>
                      <td className="px-6 py-4 text-neutral-300">{hash.thc_percent || "-"}</td>
                      <td className="px-6 py-4 text-neutral-300">
                        {hash.consistency?.split(' ').slice(0, 2).join(' ') || "-"}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEdit(hash)}
                            className="p-2 text-neutral-400 hover:text-yellow-400 transition-colors"
                            data-testid={`edit-hash-${i}`}
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(hash.id)}
                            className="p-2 text-neutral-400 hover:text-red-400 transition-colors"
                            data-testid={`delete-hash-${i}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {hashProducts.length === 0 && (
                <div className="p-12 text-center text-neutral-400">
                  No hash products found. Add your first hash product!
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <EditModal
          type={activeTab}
          item={editItem}
          onSave={handleSave}
          onClose={() => setShowModal(false)}
          saving={saving}
        />
      )}
    </div>
  );
};

// Edit Modal Component
const EditModal = ({ type, item, onSave, onClose, saving }) => {
  const [formData, setFormData] = useState(
    type === "strains"
      ? {
          name: item?.name || "",
          crossings: item?.crossings || "",
          strain_type: item?.strain_type || "Hybrid",
          effects: item?.effects || "",
          grower: item?.grower || "",
          availability: item?.availability || "",
          thc_cbd: item?.thc_cbd || "",
          image_url: item?.image_url || "",
          image_alt: item?.image_alt || "",
          rating: item?.rating || "",
          wizards_thoughts: item?.wizards_thoughts || "",
          status: item?.status || "PUBLISHED"
        }
      : {
          title: item?.title || "",
          description: item?.description || "",
          image_url: item?.image_url || "",
          image_alt: item?.image_alt || "",
          grower: item?.grower || "",
          thc_percent: item?.thc_percent || "",
          consistency: item?.consistency || "",
          status: item?.status || "PUBLISHED"
        }
  );

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Convert rating to number if present
    const submitData = { ...formData };
    if (type === "strains" && submitData.rating) {
      submitData.rating = parseFloat(submitData.rating);
    }
    onSave(submitData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" data-testid="edit-modal">
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto glass-strong rounded-3xl p-6 animate-fade-in">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-cinzel text-2xl font-bold text-white">
            {item ? "Edit" : "Add"} {type === "strains" ? "Strain" : "Hash Product"}
          </h2>
          <button onClick={onClose} className="p-2 text-neutral-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {type === "strains" ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-neutral-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-yellow-500/50"
                    data-testid="strain-name-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Type *</label>
                  <select
                    name="strain_type"
                    value={formData.strain_type}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-neutral-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-yellow-500/50"
                    data-testid="strain-type-select"
                  >
                    <option value="Sativa">Sativa</option>
                    <option value="Indica">Indica</option>
                    <option value="Hybrid">Hybrid</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Grower *</label>
                  <input
                    type="text"
                    name="grower"
                    value={formData.grower}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-neutral-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-yellow-500/50"
                    data-testid="strain-grower-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">THC / CBD %</label>
                  <input
                    type="text"
                    name="thc_cbd"
                    value={formData.thc_cbd}
                    onChange={handleChange}
                    placeholder="e.g., THC 24% | CBD <1%"
                    className="w-full px-4 py-3 bg-neutral-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-yellow-500/50"
                    data-testid="strain-thc-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">Crossings</label>
                <input
                  type="text"
                  name="crossings"
                  value={formData.crossings}
                  onChange={handleChange}
                  placeholder="e.g., Parent Strain A × Parent Strain B"
                  className="w-full px-4 py-3 bg-neutral-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-yellow-500/50"
                  data-testid="strain-crossings-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">Effects *</label>
                <input
                  type="text"
                  name="effects"
                  value={formData.effects}
                  onChange={handleChange}
                  required
                  placeholder="e.g., Relaxed · Euphoric · Creative"
                  className="w-full px-4 py-3 bg-neutral-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-yellow-500/50"
                  data-testid="strain-effects-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Availability</label>
                  <input
                    type="text"
                    name="availability"
                    value={formData.availability}
                    onChange={handleChange}
                    placeholder="e.g., De Medley"
                    className="w-full px-4 py-3 bg-neutral-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-yellow-500/50"
                    data-testid="strain-availability-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Rating (1-5)</label>
                  <input
                    type="number"
                    name="rating"
                    value={formData.rating}
                    onChange={handleChange}
                    min="1"
                    max="5"
                    step="0.1"
                    placeholder="e.g., 4.5"
                    className="w-full px-4 py-3 bg-neutral-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-yellow-500/50"
                    data-testid="strain-rating-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">Image URL</label>
                <input
                  type="url"
                  name="image_url"
                  value={formData.image_url}
                  onChange={handleChange}
                  placeholder="https://..."
                  className="w-full px-4 py-3 bg-neutral-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-yellow-500/50"
                  data-testid="strain-image-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">Wizard's Thoughts</label>
                <textarea
                  name="wizards_thoughts"
                  value={formData.wizards_thoughts}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Your personal review..."
                  className="w-full px-4 py-3 bg-neutral-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-yellow-500/50 resize-none"
                  data-testid="strain-thoughts-input"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">Title *</label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 bg-neutral-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-yellow-500/50"
                  data-testid="hash-title-input"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">Grower *</label>
                  <input
                    type="text"
                    name="grower"
                    value={formData.grower}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-3 bg-neutral-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-yellow-500/50"
                    data-testid="hash-grower-input"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-2">THC %</label>
                  <input
                    type="text"
                    name="thc_percent"
                    value={formData.thc_percent}
                    onChange={handleChange}
                    placeholder="e.g., THC 18% | CBD 5%"
                    className="w-full px-4 py-3 bg-neutral-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-yellow-500/50"
                    data-testid="hash-thc-input"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">Consistency</label>
                <input
                  type="text"
                  name="consistency"
                  value={formData.consistency}
                  onChange={handleChange}
                  placeholder="e.g., Dry Sift, Traditional Hash..."
                  className="w-full px-4 py-3 bg-neutral-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-yellow-500/50"
                  data-testid="hash-consistency-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">Image URL</label>
                <input
                  type="url"
                  name="image_url"
                  value={formData.image_url}
                  onChange={handleChange}
                  placeholder="https://..."
                  className="w-full px-4 py-3 bg-neutral-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-yellow-500/50"
                  data-testid="hash-image-input"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-2">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Describe the hash product..."
                  className="w-full px-4 py-3 bg-neutral-800/50 border border-white/10 rounded-xl text-white focus:outline-none focus:border-yellow-500/50 resize-none"
                  data-testid="hash-description-input"
                />
              </div>
            </>
          )}

          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 bg-white/10 text-white rounded-xl font-medium hover:bg-white/20 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 px-6 py-3 bg-yellow-400 text-black rounded-xl font-medium hover:bg-yellow-500 transition-colors disabled:opacity-50"
              data-testid="save-item-btn"
            >
              {saving ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Save className="w-5 h-5" />
              )}
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
