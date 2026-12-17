'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  Users,
  ArrowLeft,
  Pencil,
  Shield,
  Mail,
  Calendar,
  Loader2,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { PERMISSION_MODULES, ACTION_LABELS } from '@/lib/rbac';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';

export default function ViewUserPage() {
  const params = useParams();
  const userId = params?.id;
  const { can, isSuperAdmin } = useAdminAuth();

  const [targetUser, setTargetUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!userId) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/admin/users/${userId}?t=${Date.now()}`, {
          cache: 'no-store',
        });
        const json = await res.json();
        if (!res.ok || !json.status || !json.data) {
          throw new Error(json.message || 'Failed to load user');
        }
        if (active) setTargetUser(json.data);
      } catch (err) {
        if (active) setError(err.message || 'Failed to load user');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [userId]);

  const groupedPermissions = useMemo(() => {
    if (!targetUser?.permissions) return [];
    const labelMap = new Map(PERMISSION_MODULES.map((m) => [m.key, m.label]));
    const groups = new Map();
    for (const p of targetUser.permissions) {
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
  }, [targetUser]);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !targetUser) {
    return (
      <div className="max-w-3xl mx-auto bg-white rounded-2xl border border-red-200 p-8 text-center space-y-3">
        <AlertTriangle className="w-10 h-10 text-red-500 mx-auto" />
        <h2 className="text-lg font-bold text-gray-900">{error || 'User not found'}</h2>
        <Link
          href="/admin/users"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Users
        </Link>
      </div>
    );
  }

  const targetIsSuper = (targetUser.roles || []).some(
    (r) => String(r).toLowerCase() === 'super admin'
  );
  const canEdit = can('users.edit') && (!targetIsSuper || isSuperAdmin);

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <Link
            href="/admin/users"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Users
          </Link>
          <div className="flex items-center gap-3 flex-wrap">
            <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-sm uppercase">
              {(targetUser.name || 'U').substring(0, 2)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-gray-900">{targetUser.name}</h1>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                    targetUser.is_active
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-red-50 text-red-700 border border-red-200'
                  }`}
                >
                  {targetUser.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 mt-1">
                <span className="inline-flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" /> {targetUser.email}
                </span>
                {targetUser.created_at && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" /> Created{' '}
                    {new Date(targetUser.created_at).toLocaleDateString()}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {canEdit && (
          <Link
            href={`/admin/users/${targetUser.id}/edit`}
            className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-2 self-start sm:self-center"
          >
            <Pencil className="w-4 h-4" /> Edit User
          </Link>
        )}
      </div>

      {/* Assigned Roles */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-3">
        <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
          <Shield className="w-4 h-4 text-indigo-600" />
          Assigned Roles
        </h2>
        {targetUser.roles && targetUser.roles.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {targetUser.roles.map((r) => (
              <span
                key={r}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-800 border border-blue-200"
              >
                <Users className="w-3.5 h-3.5" />
                {r}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-400 italic">No roles assigned to this user.</p>
        )}
      </div>

      {/* Effective Permissions */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">
          Effective Permissions ({targetIsSuper ? 'Unrestricted Super Admin' : targetUser.permissions?.length || 0})
        </h2>

        {groupedPermissions.length === 0 ? (
          <p className="text-sm text-gray-400 italic">No permissions granted.</p>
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
    </div>
  );
}
