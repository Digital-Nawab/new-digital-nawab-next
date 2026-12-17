'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Shield,
  ArrowLeft,
  Save,
  CheckSquare,
  Square,
  Loader2,
  AlertTriangle,
  Lock,
} from 'lucide-react';
import { PERMISSION_MODULES, ACTION_LABELS } from '@/lib/rbac';
import { useAdminAuth } from './AdminAuthContext';

export default function RoleFormPage({ mode = 'create', roleId = null }) {
  const router = useRouter();
  const { isSuperAdmin } = useAdminAuth();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [permissions, setPermissions] = useState([]);
  const [moduleSearch, setModuleSearch] = useState('');
  const [activeGroup, setActiveGroup] = useState('All');
  const [isSystemRole, setIsSystemRole] = useState(false);
  const [isSuperAdminTarget, setIsSuperAdminTarget] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    is_active: 1,
    permissions: [],
  });

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const requests = [fetch(`/api/admin/permissions?t=${Date.now()}`, { cache: 'no-store' })];
        if (mode === 'edit' && roleId) {
          requests.push(fetch(`/api/admin/roles/${roleId}?t=${Date.now()}`, { cache: 'no-store' }));
        }

        const [pRes, rRes] = await Promise.all(requests);
        const pJson = await pRes.json();

        if (!pRes.ok || !pJson.status) {
          throw new Error(pJson.message || 'Failed to load permissions');
        }

        if (active) {
          setPermissions(Array.isArray(pJson.data) ? pJson.data : []);
        }

        if (rRes) {
          const rJson = await rRes.json();
          if (!rRes.ok || !rJson.status || !rJson.data) {
            throw new Error(rJson.message || 'Failed to load role');
          }
          if (active) {
            const r = rJson.data;
            setIsSystemRole(Boolean(r.is_system));
            setIsSuperAdminTarget(String(r.name).toLowerCase() === 'super admin');
            setFormData({
              name: r.name || '',
              description: r.description || '',
              is_active: r.is_active === 0 ? 0 : 1,
              permissions: Array.isArray(r.permissions) ? r.permissions : [],
            });
          }
        }
      } catch (err) {
        if (active) setError(err.message || 'Failed to load form data');
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [mode, roleId]);

  const groupedModules = useMemo(() => {
    const metaMap = new Map(PERMISSION_MODULES.map((m, idx) => [m.key, { ...m, order: idx }]));
    const q = moduleSearch.trim().toLowerCase();

    const groups = new Map();
    for (const perm of permissions) {
      if (!isSuperAdmin && (perm.name.startsWith('roles.') || perm.name.startsWith('permissions.'))) {
        continue;
      }
      const modKey = perm.module || (perm.name.includes('.') ? perm.name.split('.')[0] : 'general');
      const meta = metaMap.get(modKey);
      const groupName = meta?.group || 'Other';
      const label =
        meta?.label || modKey.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

      if (activeGroup !== 'All' && groupName !== activeGroup) continue;
      if (q && !label.toLowerCase().includes(q) && !perm.name.toLowerCase().includes(q)) {
        continue;
      }

      if (!groups.has(modKey)) {
        groups.set(modKey, {
          key: modKey,
          label,
          group: groupName,
          order: meta ? meta.order : 999,
          items: [],
        });
      }
      groups.get(modKey).items.push(perm);
    }

    return Array.from(groups.values()).sort(
      (a, b) => a.order - b.order || a.label.localeCompare(b.label)
    );
  }, [permissions, isSuperAdmin, moduleSearch, activeGroup]);

  const groupNames = useMemo(() => {
    const set = new Set(['All']);
    for (const m of PERMISSION_MODULES) {
      if (!isSuperAdmin && (m.key === 'roles' || m.key === 'permissions')) continue;
      set.add(m.group);
    }
    return Array.from(set);
  }, [isSuperAdmin]);

  const togglePermission = (permName) => {
    if (isSuperAdminTarget) return;
    setFormData((prev) => ({
      ...prev,
      permissions: prev.permissions.includes(permName)
        ? prev.permissions.filter((p) => p !== permName)
        : [...prev.permissions, permName],
    }));
  };

  const toggleModuleAll = (items) => {
    if (isSuperAdminTarget) return;
    const names = items.map((i) => i.name);
    const allSelected = names.every((n) => formData.permissions.includes(n));
    setFormData((prev) => {
      if (allSelected) {
        return {
          ...prev,
          permissions: prev.permissions.filter((p) => !names.includes(p)),
        };
      }
      const merged = new Set([...prev.permissions, ...names]);
      return {
        ...prev,
        permissions: Array.from(merged),
      };
    });
  };

  const handleGlobalSelectAll = (select) => {
    if (isSuperAdminTarget) return;
    if (!select) {
      setFormData((prev) => ({ ...prev, permissions: [] }));
      return;
    }
    const allNames = groupedModules.flatMap((g) => g.items.map((i) => i.name));
    setFormData((prev) => ({ ...prev, permissions: allNames }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim()) {
      setError('Role name is required.');
      return;
    }

    setSubmitting(true);
    try {
      const url = mode === 'edit' ? `/api/admin/roles/${roleId}` : '/api/admin/roles';
      const method = mode === 'edit' ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          description: formData.description.trim(),
          is_active: formData.is_active,
          permissions: formData.permissions,
        }),
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.status) {
        setError(json.message || 'Failed to save role');
        setSubmitting(false);
        return;
      }

      router.push('/admin/roles');
      router.refresh();
    } catch (err) {
      setError(err.message || 'An error occurred while saving role');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/admin/roles"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Roles
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
            <Shield className="w-6 h-6 text-indigo-600" />
            {mode === 'edit' ? `Edit Role: ${formData.name}` : 'Create New Role'}
          </h1>
          <p className="text-sm text-gray-500">
            Configure role details and assign module-level permissions cleanly
          </p>
        </div>

        <div className="text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-3.5 py-2 rounded-full self-start sm:self-center">
          {formData.permissions.length} Permissions Selected
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-medium flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {isSuperAdminTarget && (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm flex items-center gap-2">
          <Lock className="w-4 h-4 shrink-0" />
          <span>
            <strong>Super Admin</strong> is a protected system role with unrestricted access to all modules.
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Role Details Card */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-5">
          <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">
            Role Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Role Name *
              </label>
              <input
                type="text"
                required
                disabled={isSystemRole}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. content_manager, lead_executive"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-indigo-500 outline-none disabled:bg-gray-100 disabled:text-gray-500"
              />
              {isSystemRole && (
                <p className="text-xs text-gray-500 mt-1">
                  System role name is protected and cannot be renamed.
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Status
              </label>
              <select
                disabled={isSuperAdminTarget}
                value={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-indigo-500 outline-none disabled:bg-gray-100"
              >
                <option value={1}>Active (Enabled)</option>
                <option value={0}>Inactive (Disabled)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Description
            </label>
            <textarea
              rows={2}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Briefly describe what this role is responsible for..."
              className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
            />
          </div>
        </div>

        {/* Module-Wise Permissions Matrix */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-gray-900">
                Assign Permissions by Module
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Select exact actions (View, Create, Edit, Delete) allowed for this role
              </p>
            </div>

            {!isSuperAdminTarget && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleGlobalSelectAll(true)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 cursor-pointer"
                >
                  Select All Visible
                </button>
                <button
                  type="button"
                  onClick={() => handleGlobalSelectAll(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200 cursor-pointer"
                >
                  Deselect All
                </button>
              </div>
            )}
          </div>

          {/* Search & Section Filter */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <input
              type="text"
              value={moduleSearch}
              onChange={(e) => setModuleSearch(e.target.value)}
              placeholder="Filter modules or permissions (e.g. enquiries, seo, hero)..."
              className="flex-1 px-3.5 py-2 text-sm rounded-xl border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-indigo-500 outline-none"
            />
            <select
              value={activeGroup}
              onChange={(e) => setActiveGroup(e.target.value)}
              className="px-3.5 py-2 text-sm rounded-xl border border-gray-300 bg-white text-gray-700 focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              {groupNames.map((g) => (
                <option key={g} value={g}>
                  {g === 'All' ? 'All Sidebar Sections' : g}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {groupedModules.map((group) => {
              const allSelected =
                group.items.length > 0 &&
                group.items.every((item) => formData.permissions.includes(item.name));

              return (
                <div
                  key={group.key}
                  className="rounded-xl border border-gray-200 bg-gray-50/50 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-gray-200/70">
                    <h3 className="text-sm font-bold text-gray-900">{group.label}</h3>
                    {!isSuperAdminTarget && (
                      <button
                        type="button"
                        onClick={() => toggleModuleAll(group.items)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                      >
                        {allSelected ? (
                          <>
                            <CheckSquare className="w-3.5 h-3.5" /> Deselect All
                          </>
                        ) : (
                          <>
                            <Square className="w-3.5 h-3.5" /> Select All
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {group.items.map((perm) => {
                      const checked = formData.permissions.includes(perm.name);
                      const actionText =
                        ACTION_LABELS[perm.action] ||
                        perm.action ||
                        perm.name;
                      return (
                        <label
                          key={perm.id}
                          className={`flex items-center gap-2.5 p-2.5 rounded-lg border text-xs transition ${
                            checked
                              ? 'bg-indigo-50/90 border-indigo-300 text-indigo-900'
                              : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                          } ${isSuperAdminTarget ? 'opacity-75 cursor-not-allowed' : 'cursor-pointer'}`}
                        >
                          <input
                            type="checkbox"
                            disabled={isSuperAdminTarget}
                            checked={checked}
                            onChange={() => togglePermission(perm.name)}
                            className="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          <div className="min-w-0">
                            <div className="font-semibold capitalize">{actionText}</div>
                            <div className="text-[10px] text-gray-500 truncate">{perm.name}</div>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Submit Actions */}
        <div className="flex items-center justify-end gap-3 bg-white rounded-2xl border border-gray-200 p-5 shadow-xs">
          <Link
            href="/admin/roles"
            className="px-5 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {submitting
              ? 'Saving...'
              : mode === 'edit'
              ? 'Update Role'
              : 'Create Role'}
          </button>
        </div>
      </form>
    </div>
  );
}
