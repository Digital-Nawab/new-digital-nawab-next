'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Key,
  Search,
  Plus,
  Pencil,
  Trash2,
  X,
  Shield,
  CheckSquare,
  Square,
  Save,
  Loader2,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { PERMISSION_MODULES, ACTION_LABELS } from '@/lib/rbac';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';

export default function PermissionsPage() {
  const { can, isSuperAdmin } = useAdminAuth();

  const [permissions, setPermissions] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [moduleFilter, setModuleFilter] = useState('all');
  const [selectedRoleId, setSelectedRoleId] = useState('');
  const [rolePermsDraft, setRolePermsDraft] = useState([]);
  const [savingRolePerms, setSavingRolePerms] = useState(false);
  const [alert, setAlert] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [pRes, rRes] = await Promise.all([
        fetch(`/api/admin/permissions?t=${Date.now()}`, { cache: 'no-store' }),
        fetch(`/api/admin/roles?t=${Date.now()}`, { cache: 'no-store' }),
      ]);
      const pJson = await pRes.json();
      const rJson = await rRes.json();

      if (pRes.ok && pJson.status && Array.isArray(pJson.data)) {
        setPermissions(pJson.data);
      } else {
        setAlert({ type: 'error', message: pJson.message || 'Failed to load permissions' });
      }

      if (rRes.ok && rJson.status && Array.isArray(rJson.data)) {
        setRoles(rJson.data);
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to load permissions' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const selectedRole = useMemo(
    () => roles.find((r) => String(r.id) === String(selectedRoleId)) || null,
    [roles, selectedRoleId]
  );

  useEffect(() => {
    if (selectedRole) {
      setRolePermsDraft(Array.isArray(selectedRole.permissions) ? selectedRole.permissions : []);
    } else {
      setRolePermsDraft([]);
    }
  }, [selectedRole]);

  const groupedModules = useMemo(() => {
    const labelMap = new Map(PERMISSION_MODULES.map((m) => [m.key, m.label]));
    const orderMap = new Map(PERMISSION_MODULES.map((m, idx) => [m.key, idx]));
    const q = searchTerm.trim().toLowerCase();

    const groups = new Map();
    for (const perm of permissions) {
      const modKey = perm.module || (perm.name.includes('.') ? perm.name.split('.')[0] : 'general');
      if (moduleFilter !== 'all' && modKey !== moduleFilter) continue;

      const label =
        labelMap.get(modKey) ||
        modKey.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

      if (
        q &&
        !(perm.name || '').toLowerCase().includes(q) &&
        !(perm.description || '').toLowerCase().includes(q) &&
        !label.toLowerCase().includes(q)
      ) {
        continue;
      }

      if (!groups.has(modKey)) {
        groups.set(modKey, {
          key: modKey,
          label,
          items: [],
        });
      }
      groups.get(modKey).items.push(perm);
    }

    return Array.from(groups.values()).sort((a, b) => {
      const oa = orderMap.has(a.key) ? orderMap.get(a.key) : 999;
      const ob = orderMap.has(b.key) ? orderMap.get(b.key) : 999;
      return oa - ob || a.label.localeCompare(b.label);
    });
  }, [permissions, searchTerm, moduleFilter]);

  const isSelectedRoleProtected =
    selectedRole && String(selectedRole.name).toLowerCase() === 'super admin';

  const canModifySelectedRole =
    Boolean(selectedRole) &&
    can('roles.edit') &&
    !isSelectedRoleProtected &&
    (isSuperAdmin || true);

  const toggleDraftPerm = (permName) => {
    if (!canModifySelectedRole) return;
    if (!isSuperAdmin && (permName.startsWith('roles.') || permName.startsWith('permissions.'))) {
      return;
    }
    setRolePermsDraft((prev) =>
      prev.includes(permName) ? prev.filter((p) => p !== permName) : [...prev, permName]
    );
  };

  const toggleModuleInDraft = (items) => {
    if (!canModifySelectedRole) return;
    const allowedItems = items.filter(
      (i) => isSuperAdmin || (!i.name.startsWith('roles.') && !i.name.startsWith('permissions.'))
    );
    const names = allowedItems.map((i) => i.name);
    if (names.length === 0) return;

    const allChecked = names.every((n) => rolePermsDraft.includes(n));
    setRolePermsDraft((prev) =>
      allChecked
        ? prev.filter((p) => !names.includes(p))
        : Array.from(new Set([...prev, ...names]))
    );
  };

  const saveRoleAssignment = async () => {
    if (!selectedRole || !canModifySelectedRole) return;
    setSavingRolePerms(true);
    try {
      const res = await fetch(`/api/admin/roles/${selectedRole.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: selectedRole.name,
          description: selectedRole.description || '',
          is_active: selectedRole.is_active,
          permissions: rolePermsDraft,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.status) {
        setAlert({
          type: 'success',
          message: `Updated permissions for role "${selectedRole.name}".`,
        });
        fetchData();
      } else {
        setAlert({ type: 'error', message: json.message || 'Failed to update role permissions' });
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to save permissions' });
    } finally {
      setSavingRolePerms(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/permissions/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.status) {
        setAlert({ type: 'success', message: 'Permission deleted successfully' });
        setDeleteTarget(null);
        fetchData();
      } else {
        setAlert({ type: 'error', message: json.message || 'Failed to delete permission' });
        setDeleteTarget(null);
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to delete permission' });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
            <Key className="w-7 h-7 text-emerald-600" />
            Permissions Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Module-grouped access keys, role assignments, and quick role-permission mapping
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1.5 rounded-full">
            {permissions.length} Total Keys
          </span>
          {can('permissions.create') && (
            <Link
              href="/admin/permissions/create"
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-5 py-2.5 rounded-xl inline-flex items-center gap-2 shadow-sm transition text-sm"
            >
              <Plus className="w-4 h-4" />
              Create Permission
            </Link>
          )}
        </div>
      </div>

      {/* Filters & Role Matrix Selector */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
        <div className="lg:col-span-4 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search permission key or module..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none bg-white text-gray-900 text-sm"
          />
        </div>

        <div className="lg:col-span-3">
          <select
            value={moduleFilter}
            onChange={(e) => setModuleFilter(e.target.value)}
            className="w-full px-3.5 py-2 border border-gray-300 rounded-xl text-sm text-gray-700 bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
          >
            <option value="all">All Modules</option>
            {PERMISSION_MODULES.map((m) => (
              <option key={m.key} value={m.key}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        {can('roles.edit') && (
          <div className="lg:col-span-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <select
              value={selectedRoleId}
              onChange={(e) => setSelectedRoleId(e.target.value)}
              className="flex-1 px-3.5 py-2 border border-indigo-200 bg-indigo-50/40 rounded-xl text-sm text-gray-800 focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="">-- Select a Role to Edit Assignments --</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.permissions?.length || 0} perms)
                </option>
              ))}
            </select>

            {selectedRole && !isSelectedRoleProtected && (
              <button
                type="button"
                disabled={savingRolePerms}
                onClick={saveRoleAssignment}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
              >
                {savingRolePerms ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                Save Role Access
              </button>
            )}
          </div>
        )}
      </div>

      {/* Alert */}
      {alert && (
        <div
          className={`p-4 rounded-xl flex items-center justify-between border text-sm font-medium ${
            alert.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-red-50 text-red-800 border-red-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {alert.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{alert.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setAlert(null)}
            className="text-gray-400 hover:text-gray-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Module-Grouped Permissions List */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-20 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        </div>
      ) : groupedModules.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-14 text-center space-y-2">
          <Key className="w-12 h-12 text-gray-300 mx-auto" />
          <h3 className="text-lg font-semibold text-gray-900">No permissions found</h3>
          <p className="text-sm text-gray-500">Adjust your search or module filter.</p>
        </div>
      ) : (
        <div className="space-y-5">
          {groupedModules.map((group) => {
            const selectableNames = group.items
              .filter(
                (i) =>
                  isSuperAdmin ||
                  (!i.name.startsWith('roles.') && !i.name.startsWith('permissions.'))
              )
              .map((i) => i.name);
            const allInModuleChecked =
              selectedRole &&
              selectableNames.length > 0 &&
              selectableNames.every((n) => rolePermsDraft.includes(n));

            return (
              <div
                key={group.key}
                className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden"
              >
                <div className="px-6 py-4 bg-gray-50/80 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <h2 className="text-base font-bold text-gray-900">{group.label}</h2>
                    <span className="text-xs font-semibold text-gray-500 bg-white border border-gray-200 px-2 py-0.5 rounded-full">
                      {group.items.length}
                    </span>
                  </div>

                  {canModifySelectedRole && selectableNames.length > 0 && (
                    <button
                      type="button"
                      onClick={() => toggleModuleInDraft(group.items)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer self-start sm:self-center"
                    >
                      {allInModuleChecked ? (
                        <>
                          <CheckSquare className="w-4 h-4" /> Deselect All in {group.label}
                        </>
                      ) : (
                        <>
                          <Square className="w-4 h-4" /> Select All in {group.label}
                        </>
                      )}
                    </button>
                  )}
                </div>

                <div className="divide-y divide-gray-100">
                  {group.items.map((perm) => {
                    const isChecked = rolePermsDraft.includes(perm.name);
                    const restrictedForCaller =
                      !isSuperAdmin &&
                      (perm.name.startsWith('roles.') || perm.name.startsWith('permissions.'));

                    return (
                      <div
                        key={perm.id}
                        className="px-6 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-gray-50/50 transition"
                      >
                        <div className="flex items-start gap-3">
                          {selectedRole && (
                            <input
                              type="checkbox"
                              disabled={!canModifySelectedRole || restrictedForCaller}
                              checked={isChecked}
                              onChange={() => toggleDraftPerm(perm.name)}
                              className="mt-1 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer disabled:opacity-50"
                            />
                          )}
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-mono text-sm font-bold text-gray-900">
                                {perm.name}
                              </span>
                              <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                                {ACTION_LABELS[perm.action] || perm.action || 'manage'}
                              </span>
                            </div>
                            {perm.description && (
                              <p className="text-xs text-gray-500 mt-0.5">{perm.description}</p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between md:justify-end gap-4">
                          {/* Assigned Roles Chips */}
                          <div className="flex flex-wrap items-center gap-1.5">
                            {perm.assigned_roles && perm.assigned_roles.length > 0 ? (
                              perm.assigned_roles.map((r) => (
                                <span
                                  key={r.id}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-indigo-50 text-indigo-700 border border-indigo-200"
                                >
                                  <Shield className="w-2.5 h-2.5" />
                                  {r.name}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-gray-400 italic">No roles assigned</span>
                            )}
                          </div>

                          {/* Edit / Delete Actions */}
                          <div className="flex items-center gap-1.5 shrink-0">
                            {can('permissions.edit') && (
                              <Link
                                href={`/admin/permissions/${perm.id}/edit`}
                                className="p-1.5 text-gray-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg border border-gray-200"
                                title="Edit Permission"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </Link>
                            )}
                            {can('permissions.delete') && (
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(perm)}
                                className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg border border-gray-200 cursor-pointer"
                                title="Delete Permission"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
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
              <h3 className="text-lg font-bold text-gray-900">Delete Permission?</h3>
              <p className="text-sm text-gray-500 mt-1">
                Are you sure you want to delete{' '}
                <span className="font-mono font-semibold text-gray-800">{deleteTarget.name}</span>?
              </p>
            </div>
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="flex-1 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold rounded-xl text-sm cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={confirmDelete}
                className="flex-1 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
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
