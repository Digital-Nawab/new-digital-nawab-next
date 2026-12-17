export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { query, queryOne, insert } from '@/../backend/database/db.js';
import { authorizeRequest } from '@/../backend/middleware/auth.js';
import { ensureCareerSchema } from '@/../backend/helpers/career-schema.js';

const NO_CACHE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

export async function GET(req) {
  try {
    const auth = await authorizeRequest(req, { permissions: ['career.view'] });
    if (!auth.allowed) return auth.response;

    await ensureCareerSchema();
    const { searchParams } = new URL(req.url);
    const departmentId = searchParams.get('department_id');
    const search = (searchParams.get('search') || '').trim();
    const activeOnly = searchParams.get('activeOnly') === '1';

    let sql = `
      SELECT p.*, d.name AS department_name, d.is_active AS department_is_active,
        (SELECT COUNT(*) FROM careers c WHERE c.position_id = p.id AND c.deleted_at IS NULL AND c.status != 'closed') AS active_jobs_count
      FROM career_positions p
      INNER JOIN career_departments d ON p.department_id = d.id AND d.deleted_at IS NULL
      WHERE p.deleted_at IS NULL
    `;
    const params = [];

    if (departmentId) {
      sql += ' AND p.department_id = ?';
      params.push(Number(departmentId));
    }
    if (activeOnly) {
      sql += ' AND p.is_active = 1 AND d.is_active = 1';
    }
    if (search) {
      sql += ' AND (LOWER(p.name) LIKE ? OR LOWER(d.name) LIKE ?)';
      params.push(`%${search.toLowerCase()}%`, `%${search.toLowerCase()}%`);
    }

    sql += ' ORDER BY d.name ASC, p.name ASC';
    const rows = await query(sql, params);

    return NextResponse.json({ status: true, data: rows }, { headers: NO_CACHE_HEADERS });
  } catch (error) {
    console.error('GET career-positions error:', error);
    return NextResponse.json(
      { status: false, message: error.message },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

export async function POST(req) {
  try {
    const auth = await authorizeRequest(req, { permissions: ['career.create'] });
    if (!auth.allowed) return auth.response;

    await ensureCareerSchema();
    const body = await req.json();
    const department_id = Number(body?.department_id);
    const name = String(body?.name || '').trim();
    const is_active = body?.is_active === 0 || body?.is_active === false || body?.is_active === '0' ? 0 : 1;

    if (!department_id) {
      return NextResponse.json(
        { status: false, message: 'Please select a department for this position.' },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }
    if (!name) {
      return NextResponse.json(
        { status: false, message: 'Position name is required.' },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    const dept = await queryOne(
      'SELECT id, name FROM career_departments WHERE id = ? AND deleted_at IS NULL LIMIT 1',
      [department_id]
    );
    if (!dept) {
      return NextResponse.json(
        { status: false, message: 'Selected department does not exist.' },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    const existing = await queryOne(
      `SELECT id FROM career_positions
       WHERE department_id = ? AND LOWER(TRIM(name)) = LOWER(?) AND deleted_at IS NULL
       LIMIT 1`,
      [department_id, name]
    );
    if (existing) {
      return NextResponse.json(
        { status: false, message: `Position "${name}" already exists in ${dept.name}.` },
        { status: 409, headers: NO_CACHE_HEADERS }
      );
    }

    const id = await insert('career_positions', {
      department_id,
      name,
      is_active,
      created_at: new Date(),
      updated_at: new Date(),
    });
    const created = await queryOne(
      `SELECT p.*, d.name AS department_name
       FROM career_positions p
       INNER JOIN career_departments d ON p.department_id = d.id
       WHERE p.id = ?`,
      [id]
    );

    return NextResponse.json(
      { status: true, message: 'Position created successfully.', data: created },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('POST career-positions error:', error);
    return NextResponse.json(
      { status: false, message: error.message },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
