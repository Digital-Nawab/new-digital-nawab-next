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
    const search = (searchParams.get('search') || '').trim();
    const activeOnly = searchParams.get('activeOnly') === '1';

    let sql = `
      SELECT d.*,
        (SELECT COUNT(*) FROM career_positions p WHERE p.department_id = d.id AND p.deleted_at IS NULL) AS positions_count,
        (SELECT COUNT(*) FROM careers c WHERE c.department_id = d.id AND c.deleted_at IS NULL AND c.status != 'closed') AS active_jobs_count
      FROM career_departments d
      WHERE d.deleted_at IS NULL
    `;
    const params = [];

    if (activeOnly) {
      sql += ' AND d.is_active = 1';
    }
    if (search) {
      sql += ' AND LOWER(d.name) LIKE ?';
      params.push(`%${search.toLowerCase()}%`);
    }

    sql += ' ORDER BY d.name ASC';
    const rows = await query(sql, params);

    return NextResponse.json({ status: true, data: rows }, { headers: NO_CACHE_HEADERS });
  } catch (error) {
    console.error('GET career-departments error:', error);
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
    const name = String(body?.name || '').trim();
    const is_active = body?.is_active === 0 || body?.is_active === false || body?.is_active === '0' ? 0 : 1;

    if (!name) {
      return NextResponse.json(
        { status: false, message: 'Department name is required.' },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    const existing = await queryOne(
      'SELECT id FROM career_departments WHERE LOWER(TRIM(name)) = LOWER(?) AND deleted_at IS NULL LIMIT 1',
      [name]
    );
    if (existing) {
      return NextResponse.json(
        { status: false, message: `Department "${name}" already exists.` },
        { status: 409, headers: NO_CACHE_HEADERS }
      );
    }

    const id = await insert('career_departments', {
      name,
      is_active,
      created_at: new Date(),
      updated_at: new Date(),
    });
    const created = await queryOne('SELECT * FROM career_departments WHERE id = ?', [id]);

    return NextResponse.json(
      { status: true, message: 'Department created successfully.', data: created },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('POST career-departments error:', error);
    return NextResponse.json(
      { status: false, message: error.message },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
