'use client';

import { useState, useEffect, useMemo } from 'react';
import {
  Film,
  Plus,
  Edit,
  Trash2,
  X,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  ExternalLink,
  Link2,
  Eye,
} from 'lucide-react';
import { parseInstagramReelUrl } from '@/lib/instagramReel';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';

export default function AdminInstagramReelsPage() {
  const { can } = useAdminAuth();
  const canView = can('instagram_reels.view');
  const canCreate = can('instagram_reels.create');
  const canEdit = can('instagram_reels.edit');
  const canDelete = can('instagram_reels.delete');
  const [reels, setReels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingReel, setEditingReel] = useState(null);
  const [reelUrl, setReelUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [togglingId, setTogglingId] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [alertMessage, setAlertMessage] = useState('');
  const [alertType, setAlertType] = useState('success');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [previewTarget, setPreviewTarget] = useState(null);

  const fetchReels = async () => {
    if (!canView) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/instagram-reels?t=${Date.now()}`, {
        cache: 'no-store',
      });
      const json = await res.json();
      if (json.status && Array.isArray(json.data)) {
        setReels(json.data);
      } else {
        setAlertMessage(json.message || 'Failed to load Instagram reels');
        setAlertType('error');
      }
    } catch (err) {
      console.error('Failed to fetch Instagram reels:', err);
      setAlertMessage('Failed to fetch Instagram reels');
      setAlertType('error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReels();
  }, []);

  const showAlert = (message, type = 'success') => {
    setAlertMessage(message);
    setAlertType(type);
    setTimeout(() => {
      setAlertMessage('');
    }, 4000);
  };

  const resetForm = () => {
    setReelUrl('');
    setEditingReel(null);
  };

  const handleEdit = (reel) => {
    setEditingReel(reel);
    setReelUrl(reel.reel_url || '');
    document.getElementById('instagramReelForm')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const parsed = parseInstagramReelUrl(reelUrl);
    if (!parsed.isValid) {
      showAlert(parsed.error, 'error');
      return;
    }

    setSubmitting(true);
    try {
      const url = editingReel
        ? `/api/admin/instagram-reels/${editingReel.id}`
        : '/api/admin/instagram-reels';

      const res = await fetch(url, {
        method: editingReel ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reel_url: parsed.canonicalUrl,
        }),
      });

      const json = await res.json();
      if (res.ok && json.status) {
        showAlert(
          editingReel
            ? 'Instagram Reel updated successfully!'
            : 'Instagram Reel added successfully!'
        );
        resetForm();
        fetchReels();
      } else {
        showAlert(json.message || 'Operation failed', 'error');
      }
    } catch (err) {
      console.error('Error saving Instagram reel:', err);
      showAlert('Error saving Instagram Reel', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (reel) => {
    const nextStatus = reel.is_active ? 0 : 1;
    setTogglingId(reel.id);
    try {
      const res = await fetch(`/api/admin/instagram-reels/${reel.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: nextStatus }),
      });
      const json = await res.json();
      if (res.ok && json.status) {
        setReels((prev) =>
          prev.map((item) =>
            item.id === reel.id ? { ...item, is_active: nextStatus } : item
          )
        );
        showAlert(
          nextStatus ? 'Instagram Reel activated' : 'Instagram Reel deactivated'
        );
      } else {
        showAlert(json.message || 'Failed to update status', 'error');
      }
    } catch (err) {
      console.error('Error updating reel status:', err);
      showAlert('Error updating reel status', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/instagram-reels/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (res.ok && json.status) {
        setDeleteTarget(null);
        showAlert('Instagram Reel deleted successfully');
        fetchReels();
      } else {
        showAlert(json.message || 'Failed to delete Instagram Reel', 'error');
      }
    } catch (err) {
      console.error('Error deleting Instagram reel:', err);
      showAlert('Error deleting Instagram Reel', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const activeCount = useMemo(
    () => reels.filter((r) => Boolean(r.is_active)).length,
    [reels]
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
            <Film className="w-6 h-6 text-pink-600" />
            Instagram Reels Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Add, edit, activate/deactivate, and manage Instagram Reel links displayed on the public Gallery page
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="bg-blue-50 text-blue-700 px-3.5 py-1.5 rounded-full text-xs font-bold border border-blue-200">
            {reels.length} Total Reels
          </div>
          <div className="bg-emerald-50 text-emerald-700 px-3.5 py-1.5 rounded-full text-xs font-bold border border-emerald-200">
            {activeCount} Active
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

      {/* Add / Edit Form (URL Only) */}
      {(editingReel ? canEdit : canCreate) && (
      <div
        id="instagramReelForm"
        className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm"
      >
        <div className="flex items-center justify-between mb-5 pb-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            {editingReel ? (
              <>
                <Edit className="w-5 h-5 text-blue-600" />
                Edit Instagram Reel URL
              </>
            ) : (
              <>
                <Plus className="w-5 h-5 text-blue-600" />
                Add New Instagram Reel
              </>
            )}
          </h2>
          {editingReel && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-gray-600 hover:text-gray-900 bg-gray-100 px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Cancel Edit
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="reelUrlInput"
              className="block text-sm font-semibold text-gray-700 mb-1.5"
            >
              Instagram Reel URL *
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Link2 className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
                <input
                  id="reelUrlInput"
                  type="url"
                  required
                  value={reelUrl}
                  onChange={(e) => setReelUrl(e.target.value)}
                  placeholder="https://www.instagram.com/reel/Cxxxxxxxxxx/"
                  className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-900"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2.5 rounded-xl shadow-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shrink-0"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {editingReel ? 'Update Reel' : 'Add Reel'}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1.5">
              Paste any valid Instagram Reel link (e.g. https://www.instagram.com/reel/SHORTCODE/).
            </p>
          </div>
        </form>
      </div>
      )}

      {/* Reels Listing */}
      {canView && (
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">Added Instagram Reels</h2>
          <span className="text-xs text-gray-500">
            Only Active reels appear on the Gallery page
          </span>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : reels.length === 0 ? (
          <div className="text-center py-16 text-gray-500 border border-dashed border-gray-200 rounded-2xl">
            <Film className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-sm font-medium">
              No Instagram Reels added yet. Use the form above to add your first Reel URL.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {reels.map((reel) => {
              const parsed = parseInstagramReelUrl(reel.reel_url);
              const isActive = Boolean(reel.is_active);
              const isToggling = togglingId === reel.id;

              return (
                <div
                  key={reel.id}
                  className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  {/* Embed Preview */}
                  <div className="p-4 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-gray-500">
                        Reel #{reel.id}
                        {parsed.isValid ? ` • ${parsed.shortcode}` : ''}
                      </span>

                      <button
                        type="button"
                        disabled={isToggling || !canEdit}
                        onClick={() => canEdit && handleToggleStatus(reel)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-colors disabled:opacity-60 ${
                          canEdit ? 'cursor-pointer ' : 'cursor-default '
                        }${
                          isActive
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                            : 'bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100'
                        }`}
                        title={canEdit ? 'Toggle Active/Inactive Status' : 'Status'}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            isActive ? 'bg-emerald-500' : 'bg-amber-500'
                          }`}
                        />
                        {isToggling
                          ? 'Updating...'
                          : isActive
                          ? 'Active'
                          : 'Inactive'}
                      </button>
                    </div>

                    {parsed.isValid ? (
                      <div
                        className="rounded-xl overflow-hidden border border-gray-200 bg-gray-950"
                        style={{
                          position: 'relative',
                          width: '100%',
                          height: '540px',
                        }}
                      >
                        <iframe
                          src={parsed.embedUrl}
                          title={`Instagram Reel ${reel.id}`}
                          style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            border: 0,
                          }}
                          scrolling="no"
                          loading="lazy"
                          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                        />
                      </div>
                    ) : (
                      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-600">
                        Invalid Instagram URL
                      </div>
                    )}

                    <div className="bg-gray-50 border border-gray-200 rounded-xl p-2.5 flex items-center justify-between gap-2">
                      <a
                        href={reel.reel_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 hover:underline truncate font-medium"
                        title={reel.reel_url}
                      >
                        {reel.reel_url}
                      </a>
                      <a
                        href={reel.reel_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1 text-gray-500 hover:text-blue-600 shrink-0"
                        title="Open on Instagram"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="px-4 pb-4 pt-3 border-t border-gray-100 flex items-center gap-2">
                    {parsed.isValid && (
                      <button
                        type="button"
                        onClick={() => setPreviewTarget({ ...reel, embedUrl: parsed.embedUrl })}
                        className="flex items-center justify-center gap-1 py-2 px-3 bg-gray-50 hover:bg-gray-100 text-gray-700 border border-gray-200 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                        title="Preview Reel"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {canEdit && (
                    <button
                      type="button"
                      onClick={() => handleEdit(reel)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-gray-50 hover:bg-blue-50 text-gray-700 hover:text-blue-700 border border-gray-200 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Edit className="w-3.5 h-3.5" /> Edit
                    </button>
                    )}
                    {canDelete && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(reel)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      )}

      {/* Preview Modal */}
      {previewTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewTarget(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-gray-100">
              <h3 className="font-bold text-gray-900 text-base">
                Reel #{previewTarget.id} Preview
              </h3>
              <button
                type="button"
                onClick={() => setPreviewTarget(null)}
                className="p-1.5 rounded-lg text-gray-500 hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-gray-950 p-4 flex justify-center">
              <div
                className="rounded-xl overflow-hidden bg-black"
                style={{
                  position: 'relative',
                  width: '100%',
                  maxWidth: '340px',
                  height: '585px',
                  maxHeight: '78vh',
                }}
              >
                <iframe
                  src={previewTarget.embedUrl}
                  title={`Preview Reel ${previewTarget.id}`}
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    border: 0,
                  }}
                  scrolling="no"
                  allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                />
              </div>
            </div>
            <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 flex justify-end">
              <a
                href={previewTarget.reel_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
              >
                Open on Instagram <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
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
              <h3 className="text-lg font-bold text-gray-900">
                Delete Instagram Reel?
              </h3>
              <p className="text-sm text-gray-500 mt-1 break-all">
                Are you sure you want to delete{' '}
                <span className="font-semibold text-gray-800">
                  {deleteTarget.reel_url}
                </span>
                ?
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold rounded-xl text-sm transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl text-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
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
