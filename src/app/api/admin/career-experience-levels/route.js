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
    const departmentId = searchParams.get('department_id');
    const includeGlobal = searchParams.get('includeGlobal') === '1';
    const activeOnly = searchParams.get('activeOnly') === '1';

    let sql = `
      SELECT e.*, d.name AS department_name,
        (SELECT COUNT(*) FROM careers c WHERE c.experience_level_id = e.id AND c.deleted_at IS NULL AND c.status != 'closed') AS active_jobs_count
      FROM career_experience_levels e
      LEFT JOIN career_departments d ON e.department_id = d.id AND d.deleted_at IS NULL
      WHERE e.deleted_at IS NULL
    `;
    const params = [];

    if (departmentId) {
      if (includeGlobal) {
        sql += ' AND (e.department_id = ? OR e.department_id IS NULL)';
        params.push(Number(departmentId));
      } else {
        sql += ' AND e.department_id = ?';
        params.push(Number(departmentId));
      }
    }
    if (activeOnly) {
      sql += ' AND e.is_active = 1';
    }
    if (search) {
      sql += ' AND (LOWER(e.name) LIKE ? OR LOWER(COALESCE(d.name, "")) LIKE ?)';
      params.push(`%${search.toLowerCase()}%`, `%${search.toLowerCase()}%`);
    }

    sql += ' ORDER BY e.sort_order ASC, e.id ASC';
    const rows = await query(sql, params);

    return NextResponse.json({ status: true, data: rows }, { headers: NO_CACHE_HEADERS });
  } catch (error) {
    console.error('GET career-experience-levels error:', error);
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
    const department_id = body?.department_id ? Number(body.department_id) : null;
    const sort_order = Number.isFinite(Number(body?.sort_order)) ? parseInt(body.sort_order, 10) : 0;
    const is_active = body?.is_active === 0 || body?.is_active === false || body?.is_active === '0' ? 0 : 1;

    if (!name) {
      return NextResponse.json(
        { status: false, message: 'Experience level name is required.' },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    let deptName = null;
    if (department_id) {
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
      deptName = dept.name;
    }

    const existing = department_id
      ? await queryOne(
          'SELECT id FROM career_experience_levels WHERE department_id = ? AND LOWER(TRIM(name)) = LOWER(?) AND deleted_at IS NULL LIMIT 1',
          [department_id, name]
        )
      : await queryOne(
          'SELECT id FROM career_experience_levels WHERE department_id IS NULL AND LOWER(TRIM(name)) = LOWER(?) AND deleted_at IS NULL LIMIT 1',
          [name]
        );

    if (existing) {
      return NextResponse.json(
        {
          status: false,
          message: deptName
            ? `Experience level "${name}" already exists in ${deptName}.`
            : `Experience level "${name}" already exists.`,
        },
        { status: 409, headers: NO_CACHE_HEADERS }
      );
    }

    const id = await insert('career_experience_levels', {
      department_id,
      name,
      sort_order,
      is_active,
      created_at: new Date(),
      updated_at: new Date(),
    });

    const created = await queryOne(
      `SELECT e.*, d.name AS department_name
       FROM career_experience_levels e
       LEFT JOIN career_departments d ON e.department_id = d.id
       WHERE e.id = ?`,
      [id]
    );

    return NextResponse.json(
      { status: true, message: 'Experience level created successfully.', data: created },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('POST career-experience-levels error:', error);
    return NextResponse.json(
      { status: false, message: error.message },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
