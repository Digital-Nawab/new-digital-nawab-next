'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  MessageSquare,
  Clock,
  CheckCircle,
  PhoneCall,
  ArrowRight,
  RefreshCw,
  FileText,
  Briefcase,
  Users,
  FolderKanban,
  Image as ImageIcon,
  Layers,
  Film,
  Loader2,
  MapPin,
  Mail,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { useAdminAuth } from '@/components/admin/AdminAuthContext';

const STATUS_BADGE = {
  new_lead: { label: 'New Lead', cls: 'bg-amber-100 text-amber-800 border-amber-200' },
  new: { label: 'New Lead', cls: 'bg-amber-100 text-amber-800 border-amber-200' },
  contacted: { label: 'Contacted', cls: 'bg-purple-100 text-purple-800 border-purple-200' },
  converted: { label: 'Converted', cls: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  lost: { label: 'Lost', cls: 'bg-red-100 text-red-700 border-red-200' },
};

const MODULE_ICONS = {
  blogs: { icon: FileText, box: 'bg-blue-50 text-blue-600' },
  services: { icon: Layers, box: 'bg-indigo-50 text-indigo-600' },
  projects: { icon: FolderKanban, box: 'bg-emerald-50 text-emerald-600' },
  team: { icon: Users, box: 'bg-purple-50 text-purple-600' },
  career: { icon: Briefcase, box: 'bg-amber-50 text-amber-600' },
  gallery: { icon: ImageIcon, box: 'bg-pink-50 text-pink-600' },
  instagram_reels: { icon: Film, box: 'bg-rose-50 text-rose-600' },
  users: { icon: ShieldCheck, box: 'bg-slate-100 text-slate-700' },
};

function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function AdminDashboardPage() {
  const { user, can } = useAdminAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dashboardData, setDashboardData] = useState({
    canViewEnquiries: false,
    enquiriesSummary: null,
    recentEnquiries: [],
    moduleStats: [],
  });
  const [error, setError] = useState('');

  const fetchDashboard = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/admin/dashboard?t=${Date.now()}`, {
        cache: 'no-store',
      });
      const json = await res.json();
      if (res.ok && json.status) {
        setDashboardData(json.data);
      } else {
        setError(json.message || 'Unable to load dashboard summary');
      }
    } catch {
      setError('Unable to load dashboard summary');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboard(false);
  }, []);

  const canViewEnquiries = can('enquiries.view') && dashboardData.canViewEnquiries;
  const summary = dashboardData.enquiriesSummary;
  const recentEnquiries = dashboardData.recentEnquiries || [];
  const moduleStats = dashboardData.moduleStats || [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Clean Header */}
      <div className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            {Array.isArray(user?.roles) && user.roles.length > 0 && (
              <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                {user.roles.join(', ')}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-500 mt-1">
            Welcome back, {user?.name || 'Admin'}. Live overview of recent enquiries and website modules.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => fetchDashboard(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>

          {can('enquiries.view') && (
            <Link
              href="/admin/enquiries"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-semibold transition-colors shadow-xs"
            >
              <span>All Enquiries</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white rounded-2xl border border-gray-200 p-16 flex flex-col items-center justify-center text-gray-400">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600 mb-2" />
          <span className="text-sm">Loading dashboard data...</span>
        </div>
      ) : (
        <>
          {/* Enquiries Summary Cards (Live DB counts only) */}
          {canViewEnquiries && summary && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Total Enquiries
                    </p>
                    <p className="text-3xl font-bold text-gray-900 mt-1">{summary.total}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {summary.today} today • {summary.last7Days} in 7 days
                    </p>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      New / Pending Leads
                    </p>
                    <p className="text-3xl font-bold text-amber-600 mt-1">{summary.newLeads}</p>
                    <p className="text-xs text-gray-500 mt-1">Needs follow-up</p>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                    <Clock className="w-5 h-5" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Contacted
                    </p>
                    <p className="text-3xl font-bold text-purple-600 mt-1">{summary.contacted}</p>
                    <p className="text-xs text-gray-500 mt-1">In discussion</p>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                    <PhoneCall className="w-5 h-5" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-xs">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500">
                      Converted
                    </p>
                    <p className="text-3xl font-bold text-emerald-600 mt-1">{summary.converted}</p>
                    <p className="text-xs text-gray-500 mt-1">Closed enquiries</p>
                  </div>
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <CheckCircle className="w-5 h-5" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Priority / Recent Enquiries Preview (Top 5 only, full list in /admin/enquiries) */}
          {canViewEnquiries && (
            <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden">
              <div className="p-5 sm:p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Recent &amp; Priority Enquiries</h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Showing top {recentEnquiries.length} priority/latest enquiries. Manage all leads on Enquiries page.
                  </p>
                </div>
                <Link
                  href="/admin/enquiries"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                  <span>View All Enquiries ({summary?.total || 0})</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {recentEnquiries.length === 0 ? (
                <div className="p-10 text-center text-sm text-gray-500">
                  No enquiries received yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50/80 border-b border-gray-100 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                        <th className="py-3 px-5">Lead</th>
                        <th className="py-3 px-5">Contact</th>
                        <th className="py-3 px-5">Service / Requirement</th>
                        <th className="py-3 px-5">Status</th>
                        <th className="py-3 px-5">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-sm">
                      {recentEnquiries.map((item) => {
                        const badge =
                          STATUS_BADGE[item.status] || STATUS_BADGE.new_lead;
                        return (
                          <tr key={item.id} className="hover:bg-gray-50/60 transition-colors">
                            <td className="py-3.5 px-5 align-top">
                              <div className="font-semibold text-gray-900">{item.name || '—'}</div>
                              {item.city && (
                                <div className="flex items-center gap-1 text-xs text-gray-500 mt-0.5">
                                  <MapPin className="w-3 h-3 text-gray-400" />
                                  <span>{item.city}</span>
                                </div>
                              )}
                            </td>
                            <td className="py-3.5 px-5 align-top space-y-1 text-xs text-gray-700">
                              {item.number && (
                                <div className="flex items-center gap-1.5">
                                  <Phone className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                                  <span>{item.number}</span>
                                </div>
                              )}
                              {item.email && (
                                <div className="flex items-center gap-1.5 text-gray-500">
                                  <Mail className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                                  <span className="truncate max-w-[200px]">{item.email}</span>
                                </div>
                              )}
                            </td>
                            <td className="py-3.5 px-5 align-top max-w-xs">
                              <div className="text-xs font-medium text-gray-800">
                                {item.service_name || item.source || 'Website Enquiry'}
                              </div>
                              {item.message && (
                                <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                                  {item.message}
                                </p>
                              )}
                            </td>
                            <td className="py-3.5 px-5 align-top">
                              <span
                                className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${badge.cls}`}
                              >
                                {badge.label}
                              </span>
                            </td>
                            <td className="py-3.5 px-5 align-top text-xs text-gray-500 whitespace-nowrap">
                              {formatDate(item.created_at)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Permitted Website Modules Overview */}
          {moduleStats.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6 shadow-xs">
              <div className="mb-4">
                <h2 className="text-lg font-bold text-gray-900">Website Content &amp; Quick Links</h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Live record counts for sections accessible to your account
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {moduleStats.map((mod) => {
                  const style = MODULE_ICONS[mod.key] || {
                    icon: Layers,
                    box: 'bg-gray-100 text-gray-700',
                  };
                  const Icon = style.icon;
                  return (
                    <Link
                      key={mod.key}
                      href={mod.href}
                      className="p-4 rounded-xl border border-gray-200/80 hover:border-blue-300 hover:shadow-sm transition-all flex items-center justify-between gap-3 group bg-gray-50/40 hover:bg-white"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${style.box}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="text-xl font-bold text-gray-900 leading-tight">
                            {mod.count}
                          </div>
                          <div className="text-xs font-medium text-gray-600 truncate">
                            {mod.label}
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0" />
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
