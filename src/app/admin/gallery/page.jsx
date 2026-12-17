'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import {
  Images,
  Plus,
  Edit,
  Trash2,
  X,
  Upload,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  Search,
  Eye,
  Tag,
  ArrowUpDown,
} from 'lucide-react';
import { resolveAssetUrl } from '@/lib/resolveAssetUrl';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';

export default function AdminGalleryPage() {
  const { can } = useAdminAuth();
  const canView = can('gallery.view');
  const canCreate = can('gallery.create');
  const canEdit = can('gallery.edit');
  const canDelete = can('gallery.delete');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState('success');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [previewItem, setPreviewItem] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: '',
    category: '',
    alt_text: '',
    description: '',
    sort_order: 0,
    is_active: 1,
  });

  const fetchGallery = async () => {
    if (!canView) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/gallery?t=${Date.now()}`, { cache: 'no-store' });
      const json = await res.json();
      if (json.status && Array.isArray(json.data)) {
        setItems(json.data);
      }
    } catch (e) {
      console.error('Failed to fetch gallery items:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGallery();
  }, []);

  const showAlert = (message, type = 'success') => {
    setAlertMessage(message);
    setAlertType(type);
    setTimeout(() => {
      setAlertMessage('');
    }, 4000);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      category: '',
      alt_text: '',
      description: '',
      sort_order: 0,
      is_active: 1,
    });
    setImageFile(null);
    setImagePreview('');
    setEditingItem(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFile = (file) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showAlert('Please select a valid image file (PNG, JPG, WEBP, etc.)', 'error');
      return;
    }
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImagePreview(ev.target.result);
    };
    reader.readAsDataURL(file);
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setFormData({
      title: item.title || '',
      category: item.category || '',
      alt_text: item.alt_text || '',
      description: item.description || '',
      sort_order: item.sort_order ?? 0,
      is_active: item.is_active === 0 ? 0 : 1,
    });
    setImageFile(null);
    setImagePreview(resolveAssetUrl(item.image));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    document.getElementById('galleryForm')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      showAlert('Please enter an image title', 'error');
      return;
    }
    if (!formData.category.trim()) {
      showAlert('Please enter or select a category', 'error');
      return;
    }
    if (!editingItem && !imageFile) {
      showAlert('Please choose an image file to upload', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const body = new FormData();
      body.append('title', formData.title.trim());
      body.append('category', formData.category.trim());
      body.append('alt_text', formData.alt_text.trim() || formData.title.trim());
      body.append('description', formData.description.trim());
      body.append('sort_order', String(Number(formData.sort_order) || 0));
      body.append('is_active', String(formData.is_active ? 1 : 0));

      if (imageFile) {
        body.append('image', imageFile);
      }

      const url = editingItem
        ? `/api/admin/gallery/${editingItem.id}`
        : '/api/admin/gallery';

      const res = await fetch(url, {
        method: editingItem ? 'PUT' : 'POST',
        body,
      });

      const json = await res.json();
      if (res.ok && json.status) {
        showAlert(editingItem ? 'Gallery image updated successfully!' : 'Gallery image uploaded successfully!');
        resetForm();
        fetchGallery();
      } else {
        showAlert(json.message || 'Operation failed', 'error');
      }
    } catch (err) {
      console.error('Error saving gallery item:', err);
      showAlert('Error saving gallery image', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/admin/gallery/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (res.ok && json.status) {
        setDeleteTarget(null);
        showAlert('Gallery image deleted successfully');
        fetchGallery();
      } else {
        showAlert(json.message || 'Failed to delete gallery image', 'error');
      }
    } catch (err) {
      showAlert('Error deleting gallery image', 'error');
    }
  };

  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(items.map((item) => (item.category || '').trim()).filter(Boolean))
    );
    return unique;
  }, [items]);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCat =
        selectedCategory === 'All' ||
        (item.category || '').trim().toLowerCase() === selectedCategory.toLowerCase();
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (item.title || '').toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [items, selectedCategory, searchQuery]);

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
            <Images className="w-6 h-6 text-blue-600" />
            Gallery Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Upload, categorize, edit, and organize luxury gallery visuals for the public Masonry Gallery page
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-blue-50 text-blue-700 px-3.5 py-1.5 rounded-full text-xs font-bold border border-blue-200">
            {items.length} Total Images
          </div>
          <div className="bg-emerald-50 text-emerald-700 px-3.5 py-1.5 rounded-full text-xs font-bold border border-emerald-200">
            {categories.length} Categories
          </div>
        </div>
      </div>

      {/* Alert Banner */}
      {alertMessage && (
        <div
          className={`flex items-center gap-2 p-4 rounded-xl text-sm font-medium border shadow-sm ${
            alertType === 'error'
              ? 'bg-red-50 border-red-200 text-red-700'
              : 'bg-emerald-50 border-emerald-200 text-emerald-700'
          }`}
        >
          {alertType === 'error' ? (
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
          ) : (
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          )}
          <span>{alertMessage}</span>
        </div>
      )}

      {/* Add / Edit Form */}
      {(editingItem ? canEdit : canCreate) && (
      <div id="galleryForm" className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            {editingItem ? (
              <>
                <Edit className="w-5 h-5 text-blue-600" />
                Edit Gallery Image
              </>
            ) : (
              <>
                <Plus className="w-5 h-5 text-blue-600" />
                Upload New Gallery Image
              </>
            )}
          </h2>
          {editingItem && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-gray-600 hover:text-gray-900 bg-gray-100 px-3 py-1.5 rounded-lg flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" /> Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Form Fields */}
          <div className="lg:col-span-7 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Image Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Executive Strategy Summit"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-900"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Category *
                </label>
                <div className="relative">
                  <Tag className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder="e.g. Agency Life, Branding, Events"
                    className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-900"
                  />
                </div>
                {categories.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setFormData({ ...formData, category: cat })}
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border transition ${
                          formData.category.trim().toLowerCase() === cat.toLowerCase()
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-1">
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Alt Text (SEO)
                </label>
                <input
                  type="text"
                  value={formData.alt_text}
                  onChange={(e) => setFormData({ ...formData, alt_text: e.target.value })}
                  placeholder="Descriptive alt text"
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-900"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Display Order
                </label>
                <div className="relative">
                  <ArrowUpDown className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
                  <input
                    type="number"
                    value={formData.sort_order}
                    onChange={(e) => setFormData({ ...formData, sort_order: e.target.value })}
                    className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Visibility
                </label>
                <select
                  value={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: Number(e.target.value) })}
                  className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 bg-white"
                >
                  <option value={1}>Active (Published)</option>
                  <option value={0}>Hidden (Draft)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Caption / Description
              </label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Brief story or context shown on hover and inside the lightbox..."
                className="w-full px-3.5 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 resize-none"
              />
            </div>

            <div className="pt-2 flex items-center gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-xl shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {editingItem ? 'Update Gallery Image' : 'Upload to Gallery'}
              </button>
            </div>
          </div>

          {/* Right Upload / Preview Box */}
          <div className="lg:col-span-5">
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Gallery Image {editingItem ? '(Leave empty to keep current)' : '*'}
            </label>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0]);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-2xl p-4 flex flex-col items-center justify-center min-h-[250px] cursor-pointer transition-colors ${
                dragActive
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-300 bg-gray-50 hover:bg-gray-100/70'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleFile(e.target.files?.[0])}
                className="hidden"
              />
              {imagePreview ? (
                <div className="w-full flex flex-col items-center gap-3">
                  <img
                    src={imagePreview}
                    alt={formData.alt_text || formData.title || 'Gallery upload preview'}
                    className="max-h-48 w-auto rounded-xl object-contain shadow-sm border border-gray-200 bg-white"
                  />
                  <span className="text-xs font-medium text-blue-600">
                    Click or drag another image to replace
                  </span>
                </div>
              ) : (
                <div className="text-center space-y-2 py-6">
                  <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mx-auto">
                    <Upload className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-semibold text-gray-800">
                    Click to select or drag &amp; drop image
                  </p>
                  <p className="text-xs text-gray-500">
                    Supports JPG, PNG, WEBP (original aspect ratio preserved in Masonry)
                  </p>
                </div>
              )}
            </div>
          </div>
        </form>
      </div>
      )}

      {/* Filters & Uploaded Gallery Grid */}
      {canView && (
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {['All', ...categories].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition border ${
                  selectedCategory === cat
                    ? 'bg-gray-900 text-white border-gray-900'
                    : 'bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search title, category..."
              className="w-full pl-9 pr-3.5 py-2 text-sm border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-900"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="text-center py-16 text-gray-500 border border-dashed border-gray-200 rounded-2xl">
            <Images className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-sm font-medium">
              {items.length === 0
                ? 'No gallery images uploaded yet. Use the form above to add your first visual.'
                : 'No images match the current filter.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredItems.map((item) => {
              const imgSrc = resolveAssetUrl(item.image);
              return (
                <div
                  key={item.id}
                  className="group bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="relative h-52 bg-gray-100 overflow-hidden">
                      <img
                        src={imgSrc}
                        alt={item.alt_text || item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-black/70 text-white backdrop-blur-sm">
                          {item.category}
                        </span>
                      </div>
                      <div className="absolute top-2.5 right-2.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            item.is_active
                              ? 'bg-emerald-500 text-white'
                              : 'bg-amber-500 text-white'
                          }`}
                        >
                          {item.is_active ? 'Active' : 'Hidden'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        className="absolute bottom-2.5 right-2.5 p-2 rounded-lg bg-white/90 text-gray-800 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white"
                        title="Preview Full Image"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-gray-900 text-sm line-clamp-1">
                          {item.title}
                        </h3>
                        <span className="text-[11px] text-gray-400 font-medium shrink-0">
                          #{item.sort_order ?? 0}
                        </span>
                      </div>
                      {item.description && (
                        <p className="text-xs text-gray-500 mt-1.5 line-clamp-2">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {(canEdit || canDelete) && (
                  <div className="px-4 pb-4 pt-2 border-t border-gray-100 flex items-center gap-2">
                    {canEdit && (
                    <button
                      type="button"
                      onClick={() => handleEdit(item)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-gray-50 hover:bg-blue-50 text-gray-700 hover:text-blue-700 border border-gray-200 rounded-xl text-xs font-semibold transition-colors"
                    >
                      <Edit className="w-3.5 h-3.5" /> Edit
                    </button>
                    )}
                    {canDelete && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 rounded-xl text-xs font-semibold transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                    )}
                  </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
      )}

      {/* Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
              <div>
                <h3 className="font-bold text-gray-900 text-base">{previewItem.title}</h3>
                <p className="text-xs text-gray-500">{previewItem.category}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-gray-950 flex items-center justify-center max-h-[70vh] overflow-hidden p-4">
              <img
                src={resolveAssetUrl(previewItem.image)}
                alt={previewItem.alt_text || previewItem.title}
                className="max-h-[65vh] w-auto object-contain rounded-lg"
              />
            </div>
            {previewItem.description && (
              <div className="px-5 py-3 text-sm text-gray-600 bg-gray-50 border-t border-gray-100">
                {previewItem.description}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl border border-gray-200 space-y-4">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="text-center">
              <h3 className="text-lg font-bold text-gray-900">Delete Gallery Image?</h3>
              <p className="text-sm text-gray-500 mt-1">
                Are you sure you want to delete <span className="font-semibold text-gray-800">{deleteTarget.title}</span>? This will also remove the uploaded file.
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold rounded-xl text-sm transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl text-sm transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
