'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Shield,
  ArrowLeft,
  Pencil,
  Users,
  Lock,
  Loader2,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { PERMISSION_MODULES, ACTION_LABELS } from '@/lib/rbac';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';

export default function ViewRolePage() {
  const params = useParams();
  const roleId = params?.id;
  const { can, isSuperAdmin } = useAdminAuth();

  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!roleId) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/admin/roles/${roleId}?t=${Date.now()}`, {
          cache: 'no-store',
        });
        const json = await res.json();
        if (!res.ok || !json.status || !json.data) {
          throw new Error(json.message || 'Failed to load role');
        }
        if (active) setRole(json.data);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load role');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [roleId]);

  const groupedPermissions = useMemo(() => {
    if (!role?.permissions) return [];
    const labelMap = new Map(PERMISSION_MODULES.map((m) => [m.key, m.label]));
    const groups = new Map();
    for (const p of role.permissions) {
      const mod = p.includes('.') ? p.split('.')[0] : 'general';
      const action = p.includes('.') ? p.split('.').slice(1).join('.') : p;
      if (!groups.has(mod)) {
        groups.set(mod, {
          key: mod,
          label: labelMap.get(mod) || mod.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
          actions: [],
        });
      }
      groups.get(mod).actions.push({ key: p, action: ACTION_LABELS[action] || action });
    }
    return Array.from(groups.values());
  }, [role]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (error || !role) {
    return (
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-red-200 p-8 text-center space-y-3">
        <AlertTriangle className="w-10 h-10 text-red-500 mx-auto" />
        <h2 className="text-lg font-bold text-gray-900">{error || 'Role not found'}</h2>
        <Link
          href="/admin/roles"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Roles
        </Link>
      </div>
    );
  }

  const isSuperTarget = String(role.name).toLowerCase() === 'super admin';
  const canEdit = can('roles.edit') && (!isSuperTarget || isSuperAdmin);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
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
          <div className="flex items-center gap-2.5 flex-wrap">
            <Shield className="w-6 h-6 text-indigo-600" />
            <h1 className="text-2xl font-bold text-gray-900">{role.name}</h1>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                role.is_active
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-gray-100 text-gray-600 border border-gray-200'
              }`}
            >
              {role.is_active ? 'Active' : 'Inactive'}
            </span>
            {role.is_system && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                <Lock className="w-3 h-3" /> System Role
              </span>
            )}
          </div>
          {role.description && (
            <p className="text-sm text-gray-500">{role.description}</p>
          )}
        </div>

        {canEdit && (
          <Link
            href={`/admin/roles/${role.id}/edit`}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center gap-2 self-start sm:self-center"
          >
            <Pencil className="w-4 h-4" /> Edit Role
          </Link>
        )}
      </div>

      {/* Assigned Permissions Grouped by Module */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <h2 className="text-base font-bold text-gray-900">
            Assigned Permissions ({role.permissions?.length || 0})
          </h2>
        </div>

        {groupedPermissions.length === 0 ? (
          <p className="text-sm text-gray-400 italic py-4">
            No permissions assigned to this role.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {groupedPermissions.map((g) => (
              <div
                key={g.key}
                className="rounded-xl border border-gray-200 bg-gray-50/60 p-4 space-y-2.5"
              >
                <h3 className="text-sm font-bold text-gray-900">{g.label}</h3>
                <div className="flex flex-wrap gap-1.5">
                  {g.actions.map((a) => (
                    <span
                      key={a.key}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200"
                    >
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                      {a.action}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Assigned Users */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
          <Users className="w-4 h-4 text-blue-600" />
          Assigned Users ({role.users?.length || 0})
        </h2>

        {!role.users || role.users.length === 0 ? (
          <p className="text-sm text-gray-400 italic py-2">
            No users are currently assigned to this role.
          </p>
        ) : (
          <div className="divide-y divide-gray-100">
            {role.users.map((u) => (
              <div key={u.id} className="py-3 flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{u.name}</p>
                  <p className="text-xs text-gray-500">{u.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                      u.is_active
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {u.is_active ? 'Active' : 'Inactive'}
                  </span>
                  {can('users.view') && (
                    <Link
                      href={`/admin/users/${u.id}`}
                      className="text-xs font-semibold text-blue-600 hover:underline"
                    >
                      View User
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
