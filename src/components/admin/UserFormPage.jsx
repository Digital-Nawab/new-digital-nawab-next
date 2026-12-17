'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Users,
  ArrowLeft,
  Save,
  Loader2,
  AlertTriangle,
  Shield,
  Lock,
} from 'lucide-react';
import { useAdminAuth } from './AdminAuthContext';

export default function UserFormPage({ mode = 'create', userId = null }) {
  const router = useRouter();
  const { user: currentUser, isSuperAdmin } = useAdminAuth();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [roles, setRoles] = useState([]);
  const [isSelf, setIsSelf] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    is_active: 1,
    roles: [],
  });

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const requests = [fetch(`/api/admin/roles?t=${Date.now()}`, { cache: 'no-store' })];
        if (mode === 'edit' && userId) {
          requests.push(fetch(`/api/admin/users/${userId}?t=${Date.now()}`, { cache: 'no-store' }));
        }

        const [rRes, uRes] = await Promise.all(requests);
        const rJson = await rRes.json();
        if (rRes.ok && rJson.status && Array.isArray(rJson.data) && active) {
          setRoles(rJson.data.filter((r) => r.is_active === 1));
        }

        if (uRes) {
          const uJson = await uRes.json();
          if (!uRes.ok || !uJson.status || !uJson.data) {
            throw new Error(uJson.message || 'Failed to load user');
          }
          if (active) {
            const u = uJson.data;
            setIsSelf(String(u.id) === String(currentUser?.id));
            setFormData({
              name: u.name || '',
              email: u.email || '',
              password: '',
              is_active: u.is_active === 0 ? 0 : 1,
              roles: Array.isArray(u.roles) ? u.roles : [],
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
  }, [mode, userId, currentUser?.id]);

  const toggleRole = (roleName) => {
    setFormData((prev) => ({
      ...prev,
      roles: prev.roles.includes(roleName)
        ? prev.roles.filter((r) => r !== roleName)
        : [...prev.roles, roleName],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim()) {
      setError('Full name is required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (mode === 'create' && formData.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    if (mode === 'edit' && formData.password && formData.password.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }

    setSubmitting(true);
    try {
      const url = mode === 'edit' ? `/api/admin/users/${userId}` : '/api/admin/users';
      const method = mode === 'edit' ? 'PUT' : 'POST';

      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        is_active: formData.is_active,
        roles: formData.roles,
      };
      if (formData.password) {
        payload.password = formData.password;
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.status) {
        setError(json.message || 'Failed to save user');
        setSubmitting(false);
        return;
      }

      router.push('/admin/users');
      router.refresh();
    } catch (err) {
      setError(err.message || 'Failed to save user');
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-24">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-1">
        <Link
          href="/admin/users"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Users
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2.5">
          <Users className="w-6 h-6 text-blue-600" />
          {mode === 'edit' ? `Edit User: ${formData.name}` : 'Create New User'}
        </h1>
        <p className="text-sm text-gray-500">
          Manage account credentials, status, and assigned security roles
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm font-medium flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-5">
          <h2 className="text-base font-bold text-gray-900 border-b border-gray-100 pb-3">
            Account Information
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Rahul Verma"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="e.g. rahul@digitalnawab.com"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Password {mode === 'edit' ? '(Leave blank to keep unchanged)' : '*'}
              </label>
              <input
                type="password"
                required={mode === 'create'}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder={mode === 'edit' ? '••••••••' : 'Minimum 6 characters'}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Account Status
              </label>
              <select
                disabled={isSelf}
                value={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-gray-300 bg-white text-gray-900 focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-gray-100"
              >
                <option value={1}>Active (Can Sign In)</option>
                <option value={0}>Inactive (Blocked)</option>
              </select>
              {isSelf && (
                <p className="text-xs text-gray-500 mt-1">
                  You cannot deactivate your own active account.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Role Assignment */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
          <div className="border-b border-gray-100 pb-3">
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <Shield className="w-4 h-4 text-indigo-600" />
              Assign Roles
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              User permissions are inherited from their assigned role(s)
            </p>
          </div>

          {roles.length === 0 ? (
            <p className="text-sm text-gray-400 italic">No active roles available.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {roles.map((r) => {
                const isSuperRole = String(r.name).toLowerCase() === 'super admin';
                const disabled = isSuperRole && !isSuperAdmin;
                const checked = formData.roles.includes(r.name);

                return (
                  <label
                    key={r.id}
                    className={`flex items-start gap-3 p-3.5 rounded-xl border transition ${
                      checked
                        ? 'bg-blue-50/80 border-blue-300'
                        : 'bg-gray-50/50 border-gray-200 hover:bg-gray-50'
                    } ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    <input
                      type="checkbox"
                      disabled={disabled}
                      checked={checked}
                      onChange={() => toggleRole(r.name)}
                      className="mt-0.5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-bold text-gray-900">{r.name}</span>
                        {r.is_system && <Lock className="w-3 h-3 text-amber-600" />}
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {r.description || `${r.permissions?.length || 0} permissions assigned`}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 bg-white rounded-2xl border border-gray-200 p-5 shadow-xs">
          <Link
            href="/admin/users"
            className="px-5 py-2.5 rounded-xl border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm inline-flex items-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {submitting ? 'Saving...' : mode === 'edit' ? 'Update User' : 'Create User'}
          </button>
        </div>
      </form>
    </div>
  );
}
