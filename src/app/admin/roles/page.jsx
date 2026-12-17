'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Shield,
  Search,
  Plus,
  Pencil,
  Trash2,
  Eye,
  X,
  Users,
  Lock,
  AlertTriangle,
  CheckCircle2,
  Loader2,
} from 'lucide-react';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';
import { PERMISSION_MODULES } from '@/lib/rbac';

export default function RolesPage() {
  const { can, isSuperAdmin } = useAdminAuth();
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [alert, setAlert] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const moduleLabelMap = useMemo(
    () => new Map(PERMISSION_MODULES.map((m) => [m.key, m.label])),
    []
  );

  const fetchRoles = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/roles?t=${Date.now()}`, { cache: 'no-store' });
      const json = await res.json();
      if (res.ok && json.status && Array.isArray(json.data)) {
        setRoles(json.data);
      } else {
        setAlert({ type: 'error', message: json.message || 'Failed to load roles' });
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to load roles' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/roles/${deleteTarget.id}`, {
        method: 'DELETE',
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.status) {
        setAlert({ type: 'success', message: 'Role deleted successfully' });
        setDeleteTarget(null);
        fetchRoles();
      } else {
        setAlert({ type: 'error', message: json.message || 'Failed to delete role' });
        setDeleteTarget(null);
      }
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to delete role' });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const filteredRoles = useMemo(() => {
    return roles.filter((r) => {
      const q = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (r.name || '').toLowerCase().includes(q) ||
        (r.description || '').toLowerCase().includes(q);
      const matchesStatus =
        statusFilter === 'all' ||
        (statusFilter === 'active' && r.is_active === 1) ||
        (statusFilter === 'inactive' && r.is_active === 0);
      return matchesSearch && matchesStatus;
    });
  }, [roles, searchTerm, statusFilter]);

  const summarizeModules = (perms = []) => {
    const map = new Map();
    for (const p of perms) {
      const mod = p.includes('.') ? p.split('.')[0] : p;
      map.set(mod, (map.get(mod) || 0) + 1);
    }
    return Array.from(map.entries());
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
            <Shield className="w-7 h-7 text-indigo-600" />
            Roles Management
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Create roles, manage status, and assign granular module-level permissions
          </p>
        </div>

        {can('roles.create') && (
          <Link
            href="/admin/roles/create"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-5 py-2.5 rounded-xl inline-flex items-center gap-2 shadow-sm transition text-sm self-start md:self-center"
          >
            <Plus className="w-4 h-4" />
            Create New Role
          </Link>
        )}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 h-4 w-4" />
          <input
            type="text"
            placeholder="Search roles by name or description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white text-gray-900 text-sm"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3.5 py-2 border border-gray-300 rounded-xl text-sm text-gray-700 bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active Only</option>
            <option value="inactive">Inactive Only</option>
          </select>
          <span className="text-xs font-semibold text-gray-500 px-2">
            {filteredRoles.length} Roles
          </span>
        </div>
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

      {/* Full-Page Roles Table */}
      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-20 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
        </div>
      ) : filteredRoles.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-14 text-center space-y-3">
          <Shield className="w-12 h-12 text-gray-300 mx-auto" />
          <h3 className="text-lg font-semibold text-gray-900">No roles found</h3>
          <p className="text-sm text-gray-500">
            {searchTerm || statusFilter !== 'all'
              ? 'Try clearing your search or status filter.'
              : 'Create your first role to start assigning permissions.'}
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b border-gray-200 text-xs font-semibold uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-3.5 w-[70px]">ID</th>
                  <th className="px-5 py-3.5 min-w-[180px]">Role</th>
                  <th className="px-5 py-3.5 min-w-[100px]">Status</th>
                  <th className="px-5 py-3.5 min-w-[90px]">Users</th>
                  <th className="px-5 py-3.5 min-w-[280px]">Module Permissions</th>
                  <th className="px-5 py-3.5 text-right min-w-[210px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredRoles.map((role) => {
                  const isSuperTarget = String(role.name).toLowerCase() === 'super admin';
                  const modSummary = summarizeModules(role.permissions);
                  const canEditRole = can('roles.edit') && (!isSuperTarget || isSuperAdmin);
                  const canDeleteRole =
                    can('roles.delete') &&
                    !role.is_system &&
                    !isSuperTarget &&
                    Number(role.users_count || 0) === 0;

                  return (
                    <tr key={role.id} className="hover:bg-gray-50/70 transition">
                      <td className="px-5 py-4 font-mono text-gray-500">#{role.id}</td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-gray-900">{role.name}</span>
                          {role.is_system && (
                            <span
                              title="System-protected role"
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200"
                            >
                              <Lock className="w-2.5 h-2.5" /> System
                            </span>
                          )}
                        </div>
                        {role.description && (
                          <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                            {role.description}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            role.is_active
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-gray-100 text-gray-600 border border-gray-200'
                          }`}
                        >
                          {role.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-700 bg-gray-100 px-2.5 py-1 rounded-lg">
                          <Users className="w-3.5 h-3.5 text-gray-500" />
                          {role.users_count || 0}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {modSummary.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {modSummary.slice(0, 6).map(([mod, cnt]) => (
                              <span
                                key={mod}
                                className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200"
                              >
                                {moduleLabelMap.get(mod) || mod} ({cnt})
                              </span>
                            ))}
                            {modSummary.length > 6 && (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                                +{modSummary.length - 6} more
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-gray-400 italic text-xs">
                            No permissions assigned
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <div className="flex justify-end items-center gap-2">
                          <Link
                            href={`/admin/roles/${role.id}`}
                            className="px-2.5 py-1.5 border border-gray-200 text-gray-700 hover:bg-gray-100 rounded-lg text-xs font-semibold inline-flex items-center gap-1"
                          >
                            <Eye className="w-3.5 h-3.5" /> View
                          </Link>

                          {canEditRole && (
                            <Link
                              href={`/admin/roles/${role.id}/edit`}
                              className="px-2.5 py-1.5 border border-indigo-200 bg-indigo-50/70 text-indigo-700 hover:bg-indigo-100 rounded-lg text-xs font-semibold inline-flex items-center gap-1"
                            >
                              <Pencil className="w-3.5 h-3.5" /> Edit
                            </Link>
                          )}

                          {can('roles.delete') && !role.is_system && !isSuperTarget && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(role)}
                              disabled={Number(role.users_count || 0) > 0}
                              title={
                                Number(role.users_count || 0) > 0
                                  ? 'Reassign users before deleting this role'
                                  : 'Delete role'
                              }
                              className={`px-2.5 py-1.5 border rounded-lg text-xs font-semibold inline-flex items-center gap-1 ${
                                canDeleteRole
                                  ? 'border-red-200 bg-red-50 hover:bg-red-100 text-red-600 cursor-pointer'
                                  : 'border-gray-200 bg-gray-100 text-gray-400 cursor-not-allowed'
                              }`}
                            >
                              <Trash2 className="w-3.5 h-3.5" /> Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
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
              <h3 className="text-lg font-bold text-gray-900">Delete Role?</h3>
              <p className="text-sm text-gray-500 mt-1">
                Are you sure you want to delete{' '}
                <span className="font-semibold text-gray-800">{deleteTarget.name}</span>?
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
