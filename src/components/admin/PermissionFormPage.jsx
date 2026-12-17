'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Key, ArrowLeft, Save, Loader2, AlertTriangle } from 'lucide-react';
import { PERMISSION_MODULES, ACTION_LABELS } from '@/lib/rbac';

export default function PermissionFormPage({ mode = 'create', permId = null }) {
  const router = useRouter();
  const [loading, setLoading] = useState(mode === 'edit');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    module: 'blogs',
    action: 'view',
    name: 'blogs.view',
    description: '',
  });
  const [autoKey, setAutoKey] = useState(mode === 'create');

  useEffect(() => {
    if (mode !== 'edit' || !permId) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/admin/permissions/${permId}?t=${Date.now()}`, {
          cache: 'no-store',
        });
        const json = await res.json();
        if (!res.ok || !json.status || !json.data) {
          throw new Error(json.message || 'Failed to load permission');
        }
        if (active) {
          const p = json.data;
          setFormData({
            module: p.module || (p.name?.includes('.') ? p.name.split('.')[0] : 'general'),
            action: p.action || (p.name?.includes('.') ? p.name.split('.').slice(1).join('.') : 'manage'),
            name: p.name || '',
            description: p.description || '',
          });
        }
      } catch (err) {
        if (active) setError(err.message || 'Failed to load permission');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [mode, permId]);

  const handleModuleOrActionChange = (field, val) => {
    setFormData((prev) => {
      const next = { ...prev, [field]: val };
      if (autoKey) {
        next.name = `${next.module}.${next.action}`.toLowerCase();
      }
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanName = formData.name.trim().toLowerCase();
    if (!cleanName || !/^[a-z0-9_.-]+$/.test(cleanName)) {
      setError('Permission key must only contain lowercase letters, numbers, dots, underscores, or hyphens.');
      return;
    }

    setSubmitting(true);
    try {
      const url =
        mode === 'edit' ? `/api/admin/permissions/${permId}` : '/api/admin/permissions';
      const method = mode === 'edit' ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: cleanName,
          module: formData.module.trim().toLowerCase(),
          action: formData.action.trim().toLowerCase(),
          description: formData.description.trim(),
        }),
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.status) {
        setError(json.message || 'Failed to save permission');
        setSubmitting(false);
        return;
      }

      router.push('/admin/permissions');
      router.refresh();
    } catch (err) {
      setError(err.message || 'Failed to save permission');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-1">
        <Link
          href="/admin/permissions"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 hover:text-emerald-800"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Permissions
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
          <Key className="w-6 h-6 text-emerald-600" />
          {mode === 'edit' ? `Edit Permission: ${formData.name}` : 'Create Permission'}
        </h1>
        <p className="text-sm text-gray-500">
          Define a consistent module.action permission key used across backend and sidebar
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-medium flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Module *
            </label>
            <select
              value={formData.module}
              onChange={(e) => handleModuleOrActionChange('module', e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-emerald-500 outline-none"
            >
              {PERMISSION_MODULES.map((m) => (
                <option key={m.key} value={m.key}>
                  {m.label} ({m.key})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Action *
            </label>
            <select
              value={formData.action}
              onChange={(e) => handleModuleOrActionChange('action', e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-emerald-500 outline-none"
            >
              {Object.entries(ACTION_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label} ({k})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            Permission Key *
          </label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => {
              setAutoKey(false);
              setFormData({ ...formData, name: e.target.value });
            }}
            placeholder="e.g. gallery.view"
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300 bg-white text-gray-900 font-mono focus:ring-2 focus:ring-emerald-500 outline-none"
          />
          <p className="text-xs text-gray-500 mt-1">
            Standardized format: <code>module.action</code> (e.g. <code>leads.view</code>, <code>gallery.create</code>)
          </p>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            Description
          </label>
          <input
            type="text"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="e.g. View leads and contact enquiries"
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100">
          <Link
            href="/admin/permissions"
            className="px-5 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {submitting ? 'Saving...' : mode === 'edit' ? 'Update Permission' : 'Create Permission'}
          </button>
        </div>
      </form>
    </div>
  );
}
