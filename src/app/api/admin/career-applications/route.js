export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { query } from '@/../backend/database/db.js';
import { authorizeRequest } from '@/../backend/middleware/auth.js';
import { ensureCareerSchema } from '@/../backend/helpers/career-schema.js';

const NO_CACHE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

const VALID_APP_STATUSES = [
  'new',
  'under_review',
  'shortlisted',
  'interview_scheduled',
  'selected',
  'rejected',
];

export async function GET(req) {
  try {
    const auth = await authorizeRequest(req, { permissions: ['career_applications.view'] });
    if (!auth.allowed) return auth.response;

    await ensureCareerSchema();
    const { searchParams } = new URL(req.url);
    const departmentId = searchParams.get('department_id');
    const positionId = searchParams.get('position_id');
    const careerId = searchParams.get('career_id');
    const status = searchParams.get('status');
    const search = (searchParams.get('search') || '').trim();

    let sql = `
      SELECT cf.*,
        c.title AS job_title,
        c.desig,
        COALESCE(cf.department_id, c.department_id) AS department_id,
        COALESCE(cf.position_id, c.position_id) AS position_id,
        COALESCE(NULLIF(cf.department_name, ''), d.name, '') AS department_name,
        COALESCE(NULLIF(cf.position_name, ''), p.name, c.desig, '') AS position_name
      FROM careerform cf
      LEFT JOIN careers c ON cf.career_id = c.id
      LEFT JOIN career_departments d ON COALESCE(cf.department_id, c.department_id) = d.id
      LEFT JOIN career_positions p ON COALESCE(cf.position_id, c.position_id) = p.id
      WHERE 1=1
    `;
    const params = [];

    if (departmentId) {
      sql += ' AND COALESCE(cf.department_id, c.department_id) = ?';
      params.push(Number(departmentId));
    }
    if (positionId) {
      sql += ' AND COALESCE(cf.position_id, c.position_id) = ?';
      params.push(Number(positionId));
    }
    if (careerId) {
      sql += ' AND cf.career_id = ?';
      params.push(Number(careerId));
    }
    if (status && VALID_APP_STATUSES.includes(status)) {
      sql += ' AND cf.status = ?';
      params.push(status);
    }
    if (search) {
      const q = `%${search.toLowerCase()}%`;
      sql += ` AND (
        LOWER(cf.name) LIKE ? OR
        LOWER(cf.email) LIKE ? OR
        LOWER(COALESCE(cf.contact_number, '')) LIKE ? OR
        LOWER(COALESCE(cf.skills, '')) LIKE ? OR
        LOWER(COALESCE(NULLIF(cf.position_name, ''), p.name, c.desig, '')) LIKE ? OR
        LOWER(COALESCE(NULLIF(cf.department_name, ''), d.name, '')) LIKE ?
      )`;
      params.push(q, q, q, q, q, q);
    }

    sql += ' ORDER BY COALESCE(cf.applied_at, cf.created_at) DESC, cf.id DESC';
    const applications = await query(sql, params);

    return NextResponse.json(
      { status: true, data: applications },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('GET admin career-applications error:', error);
    return NextResponse.json(
      { status: false, message: error.message },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
