export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { query, queryOne } from '@/../backend/database/db.js';
import { authorizeRequest } from '@/../backend/middleware/auth.js';
import { hasPermission } from '@/lib/rbac';

const NO_CACHE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

const SUMMARY_MODULES = [
  { key: 'blogs', permission: 'blogs.view', table: 'blogs', label: 'Blog Posts', href: '/admin/blogs' },
  { key: 'services', permission: 'services.view', table: 'services', label: 'Services', href: '/admin/services' },
  { key: 'projects', permission: 'projects.view', table: 'projects', label: 'Projects', href: '/admin/projects' },
  { key: 'team', permission: 'team.view', table: 'our_team', label: 'Team Members', href: '/admin/our-team' },
  { key: 'career', permission: 'career.view', table: 'careers', label: 'Job Openings', href: '/admin/career' },
  { key: 'gallery', permission: 'gallery.view', table: 'gallery', label: 'Gallery Items', href: '/admin/gallery' },
  { key: 'instagram_reels', permission: 'instagram_reels.view', table: 'instagram_reels', label: 'Instagram Reels', href: '/admin/instagram-reels' },
  { key: 'users', permission: 'users.view', table: 'users', label: 'Admin Users', href: '/admin/users' },
];

export async function GET(req) {
  try {
    const auth = await authorizeRequest(req, { permissions: ['dashboard.view'] });
    if (!auth.allowed) return auth.response;

    const user = auth.user;
    const canViewEnquiries = hasPermission(user, 'enquiries.view');

    let enquiriesSummary = null;
    let recentEnquiries = [];

    if (canViewEnquiries) {
      const statsRow = await queryOne(
        `SELECT
          COUNT(*) AS total,
          SUM(CASE WHEN status IN ('new_lead', 'new', '') OR status IS NULL THEN 1 ELSE 0 END) AS newLeads,
          SUM(CASE WHEN status = 'contacted' THEN 1 ELSE 0 END) AS contacted,
          SUM(CASE WHEN status = 'converted' THEN 1 ELSE 0 END) AS converted,
          SUM(CASE WHEN DATE(created_at) = CURDATE() THEN 1 ELSE 0 END) AS today,
          SUM(CASE WHEN created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 1 ELSE 0 END) AS last7Days
        FROM enquiries
        WHERE isDeleted = 0 OR isDeleted IS NULL`
      );

      enquiriesSummary = {
        total: Number(statsRow?.total || 0),
        newLeads: Number(statsRow?.newLeads || 0),
        contacted: Number(statsRow?.contacted || 0),
        converted: Number(statsRow?.converted || 0),
        today: Number(statsRow?.today || 0),
        last7Days: Number(statsRow?.last7Days || 0),
      };

      recentEnquiries = await query(
        `SELECT
          e.id,
          e.name,
          e.email,
          e.number,
          e.city,
          e.message,
          e.source,
          e.status,
          e.created_at,
          s.name AS service_name
        FROM enquiries e
        LEFT JOIN services s ON e.service_id = s.id
        WHERE e.isDeleted = 0 OR e.isDeleted IS NULL
        ORDER BY
          CASE WHEN e.status IN ('new_lead', 'new', '') OR e.status IS NULL THEN 0 ELSE 1 END ASC,
          e.created_at DESC
        LIMIT 5`
      );
    }

    const moduleStats = [];
    for (const mod of SUMMARY_MODULES) {
      if (!hasPermission(user, mod.permission)) continue;
      try {
        const countRow = await queryOne(`SELECT COUNT(*) AS total FROM \`${mod.table}\``);
        moduleStats.push({
          key: mod.key,
          label: mod.label,
          href: mod.href,
          count: Number(countRow?.total || 0),
        });
      } catch {
        // Skip optional table if unavailable
      }
    }

    return NextResponse.json(
      {
        status: true,
        data: {
          canViewEnquiries,
          enquiriesSummary,
          recentEnquiries,
          moduleStats,
        },
      },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('GET /api/admin/dashboard error:', error);
    return NextResponse.json(
      { status: false, message: 'Failed to load dashboard summary' },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
