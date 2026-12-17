'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import {
  FolderKanban,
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

export default function AdminHomeProjectsPage() {
  const { can } = useAdminAuth();
  const canView = can('home_projects.view');
  const canCreate = can('home_projects.create');
  const canEdit = can('home_projects.edit');
  const canDelete = can('home_projects.delete');

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState(null);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState('success');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [previewItem, setPreviewItem] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    title: '',
    category: '',
    description: '',
    sort_order: 0,
    is_active: 1,
  });

  const fetchHomeProjects = async () => {
    if (!canView) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/home-projects?t=${Date.now()}`, {
        cache: 'no-store',
      });
      const json = await res.json();
      if (json.status && Array.isArray(json.data)) {
        setItems(json.data);
      } else {
        setAlertMessage(json.message || 'Failed to load homepage projects');
        setAlertType('error');
      }
    } catch (e) {
      console.error('Failed to fetch homepage projects:', e);
      setAlertMessage('Failed to fetch homepage projects');
      setAlertType('error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHomeProjects();
  }, [canView]);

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
      description: item.description || '',
      sort_order: item.sort_order ?? 0,
      is_active: item.is_active === 0 ? 0 : 1,
    });
    setImageFile(null);
    setImagePreview(item.image ? resolveAssetUrl(item.image) : '');
    document.getElementById('homeProjectsForm')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      showAlert('Please enter project title', 'error');
      return;
    }
    if (!formData.category.trim()) {
      showAlert('Please enter category badge', 'error');
      return;
    }
    if (!formData.description.trim()) {
      showAlert('Please enter short description', 'error');
      return;
    }
    if (!editingItem && !imageFile) {
      showAlert('Please select a project showcase image', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const body = new FormData();
      body.append('title', formData.title.trim());
      body.append('category', formData.category.trim());
      body.append('description', formData.description.trim());
      body.append('sort_order', String(formData.sort_order || 0));
      body.append('is_active', String(formData.is_active ? 1 : 0));
      if (imageFile) {
        body.append('image', imageFile);
      }

      const url = editingItem
        ? `/api/admin/home-projects/${editingItem.id}`
        : '/api/admin/home-projects';

      const res = await fetch(url, {
        method: editingItem ? 'PUT' : 'POST',
        body,
      });

      const json = await res.json();
      if (res.ok && json.status) {
        showAlert(
          editingItem
            ? 'Homepage project updated successfully!'
            : 'Homepage project added successfully!'
        );
        resetForm();
        fetchHomeProjects();
      } else {
        showAlert(json.message || 'Operation failed', 'error');
      }
    } catch (err) {
      console.error('Error saving homepage project:', err);
      showAlert('Error saving homepage project', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (item) => {
    const nextStatus = item.is_active ? 0 : 1;
    setTogglingId(item.id);
    try {
      const res = await fetch(`/api/admin/home-projects/${item.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: nextStatus }),
      });
      const json = await res.json();
      if (res.ok && json.status) {
        setItems((prev) =>
          prev.map((row) =>
            row.id === item.id ? { ...row, is_active: nextStatus } : row
          )
        );
        showAlert(
          nextStatus ? 'Project shown on Homepage' : 'Project hidden from Homepage'
        );
      } else {
        showAlert(json.message || 'Failed to update status', 'error');
      }
    } catch (err) {
      console.error('Error toggling status:', err);
      showAlert('Error updating status', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/home-projects/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (res.ok && json.status) {
        setDeleteTarget(null);
        showAlert('Homepage project deleted successfully');
        fetchHomeProjects();
      } else {
        showAlert(json.message || 'Failed to delete project', 'error');
      }
    } catch (err) {
      showAlert('Error deleting project', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const activeCount = useMemo(
    () => items.filter((i) => Number(i.is_active) === 1).length,
    [items]
  );

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Active' && Number(item.is_active) === 1) ||
        (statusFilter === 'Inactive' && Number(item.is_active) === 0);

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (item.title || '').toLowerCase().includes(q) ||
        (item.category || '').toLowerCase().includes(q) ||
        (item.description || '').toLowerCase().includes(q);

      return matchesStatus && matchesSearch;
    });
  }, [items, statusFilter, searchQuery]);

  if (!canView) {
    return (
      <div className="max-w-4xl mx-auto mt-10 bg-white border border-red-200 rounded-2xl p-8 text-center">
        <AlertTriangle className="w-10 h-10 text-red-500 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-gray-900">Access Restricted</h2>
        <p className="text-sm text-gray-500 mt-1">
          You do not have permission to view Home Page Completed Projects.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
            <FolderKanban className="w-6 h-6 text-purple-600" />
            Home Page – Completed Projects
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage the showcase project cards displayed on the Homepage Completed Projects section
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <div className="bg-blue-50 text-blue-700 px-3.5 py-1.5 rounded-full text-xs font-bold border border-blue-200">
            {items.length} Total Cards
          </div>
          <div className="bg-emerald-50 text-emerald-700 px-3.5 py-1.5 rounded-full text-xs font-bold border border-emerald-200">
            {activeCount} Active on Home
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
        <div
          id="homeProjectsForm"
          className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm"
        >
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              {editingItem ? (
                <>
                  <Edit className="w-5 h-5 text-purple-600" />
                  Edit Homepage Project
                </>
              ) : (
                <>
                  <Plus className="w-5 h-5 text-purple-600" />
                  Add Homepage Project
                </>
              )}
            </h2>
            {editingItem && (
              <button
                type="button"
                onClick={resetForm}
                className="text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1 bg-gray-100 hover:bg-gray-200 px-3 py-1.5 rounded-lg font-medium"
              >
                <X className="w-4 h-4" /> Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Image Upload Dropzone */}
            <div className="lg:col-span-5">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Project Image {editingItem ? '(Leave empty to keep current)' : '*'}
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
                  if (e.dataTransfer.files?.[0]) {
                    handleFile(e.dataTransfer.files[0]);
                  }
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`relative border-2 border-dashed rounded-2xl p-5 text-center cursor-pointer transition-all min-h-[230px] flex flex-col items-center justify-center ${
                  dragActive
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-300 bg-gray-50 hover:border-purple-400 hover:bg-purple-50/40'
                }`}
              >
                {imagePreview ? (
                  <div className="w-full space-y-3">
                    <div className="aspect-video w-full rounded-xl overflow-hidden border border-gray-200 bg-white">
                      <img
                        src={imagePreview}
                        alt="Project preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <p className="text-xs text-purple-600 font-medium">
                      Click or drag another image to replace
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mx-auto">
                      <Upload className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-semibold text-gray-700">
                      Click to upload or drag &amp; drop
                    </p>
                    <p className="text-xs text-gray-400">
                      Recommended 16:9 ratio (PNG, JPG, WEBP)
                    </p>
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.[0]) handleFile(e.target.files[0]);
                  }}
                />
              </div>
            </div>

            {/* Text & Status Fields */}
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, title: e.target.value }))
                    }
                    placeholder="e.g. ParvatiAs E-Commerce"
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                    Category Badge *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.category}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, category: e.target.value }))
                    }
                    placeholder="e.g. E-Commerce Platform"
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                  Short Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, description: e.target.value }))
                  }
                  placeholder="Write a concise 2-3 line summary for the homepage card..."
                  className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                    <ArrowUpDown className="w-3.5 h-3.5 text-gray-400" />
                    Sort Order
                  </label>
                  <input
                    type="number"
                    value={formData.sort_order}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, sort_order: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 border border-gray-300 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>

                <div className="pt-4 md:pt-6">
                  <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={Boolean(formData.is_active)}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          is_active: e.target.checked ? 1 : 0,
                        }))
                      }
                      className="w-4 h-4 rounded border-gray-300 text-purple-600 focus:ring-purple-500"
                    />
                    <span className="text-sm font-medium text-gray-700">
                      Active (Visible on Homepage)
                    </span>
                  </label>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-3">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold shadow-sm transition-colors disabled:opacity-50"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingItem ? 'Update Project' : 'Add Project'}
                </button>
                {editingItem && (
                  <button
                    type="button"
                    onClick={resetForm}
                    className="px-4 py-2.5 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 text-sm font-medium"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, category, or description..."
            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          />
        </div>

        <div className="flex items-center gap-2">
          {['All', 'Active', 'Inactive'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                statusFilter === tab
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Cards Listing */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
          <Loader2 className="w-8 h-8 animate-spin text-purple-600 mx-auto" />
          <p className="text-sm text-gray-500 mt-2">Loading homepage projects...</p>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center">
          <FolderKanban className="w-10 h-10 text-gray-300 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-gray-900">
            No homepage projects found
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            Add your first completed project showcase above to display it on the Homepage.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow"
            >
              <div className="relative aspect-video bg-gray-100 border-b border-gray-100 overflow-hidden group">
                <img
                  src={resolveAssetUrl(item.image)}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-white/95 text-gray-700 border border-gray-200 shadow-xs">
                    #{item.sort_order ?? 0}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setPreviewItem(item)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-gray-700 flex items-center justify-center shadow-sm opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Preview image"
                >
                  <Eye className="w-4 h-4" />
                </button>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                      <Tag className="w-3 h-3" />
                      {item.category}
                    </span>

                    {canEdit ? (
                      <button
                        type="button"
                        disabled={togglingId === item.id}
                        onClick={() => handleToggleStatus(item)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                          Number(item.is_active) === 1
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-gray-100 text-gray-600 border-gray-200 hover:bg-gray-200'
                        }`}
                      >
                        {togglingId === item.id
                          ? 'Saving...'
                          : Number(item.is_active) === 1
                            ? 'Active'
                            : 'Inactive'}
                      </button>
                    ) : (
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                          Number(item.is_active) === 1
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-gray-100 text-gray-600 border-gray-200'
                        }`}
                      >
                        {Number(item.is_active) === 1 ? 'Active' : 'Inactive'}
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-gray-900 leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed line-clamp-3">
                    {item.description}
                  </p>
                </div>

                {(canEdit || canDelete) && (
                  <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2">
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() => handleEdit(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 transition-colors"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        Edit
                      </button>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Image Preview Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
              <h3 className="font-bold text-gray-900 text-sm">
                {previewItem.title}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-gray-50">
              <img
                src={resolveAssetUrl(previewItem.image)}
                alt={previewItem.title}
                className="w-full max-h-[70vh] object-contain rounded-xl mx-auto"
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Delete Homepage Project?
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  Are you sure you want to delete{' '}
                  <span className="font-semibold text-gray-900">
                    {deleteTarget.title}
                  </span>
                  ? This will remove it from the Homepage.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-sm font-semibold disabled:opacity-50"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
