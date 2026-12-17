export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { query, queryOne, update, deleteById } from '@/../backend/database/db.js';
import { authorizeRequest } from '@/../backend/middleware/auth.js';
import { ensureCareerSchema } from '@/../backend/helpers/career-schema.js';

const NO_CACHE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

export async function PUT(req, { params }) {
  try {
    const auth = await authorizeRequest(req, { permissions: ['career.edit'] });
    if (!auth.allowed) return auth.response;

    await ensureCareerSchema();
    const { id } = await params;
    const existing = await queryOne(
      'SELECT * FROM career_departments WHERE id = ? AND deleted_at IS NULL LIMIT 1',
      [id]
    );
    if (!existing) {
      return NextResponse.json(
        { status: false, message: 'Department not found.' },
        { status: 404, headers: NO_CACHE_HEADERS }
      );
    }

    const body = await req.json();
    const patch = { updated_at: new Date() };

    if (body?.name !== undefined) {
      const name = String(body.name || '').trim();
      if (!name) {
        return NextResponse.json(
          { status: false, message: 'Department name cannot be empty.' },
          { status: 400, headers: NO_CACHE_HEADERS }
        );
      }
      const dup = await queryOne(
        'SELECT id FROM career_departments WHERE LOWER(TRIM(name)) = LOWER(?) AND id != ? AND deleted_at IS NULL LIMIT 1',
        [name, id]
      );
      if (dup) {
        return NextResponse.json(
          { status: false, message: `Department "${name}" already exists.` },
          { status: 409, headers: NO_CACHE_HEADERS }
        );
      }
      patch.name = name;
    }

    if (body?.is_active !== undefined) {
      patch.is_active = body.is_active === 0 || body.is_active === false || body.is_active === '0' ? 0 : 1;
    }

    await update('career_departments', patch, 'id = ?', [id]);
    const updated = await queryOne('SELECT * FROM career_departments WHERE id = ?', [id]);

    return NextResponse.json(
      { status: true, message: 'Department updated successfully.', data: updated },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('PUT career-departments error:', error);
    return NextResponse.json(
      { status: false, message: error.message },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

export async function DELETE(req, { params }) {
  try {
    const auth = await authorizeRequest(req, { permissions: ['career.delete'] });
    if (!auth.allowed) return auth.response;

    await ensureCareerSchema();
    const { id } = await params;
    const existing = await queryOne(
      'SELECT * FROM career_departments WHERE id = ? AND deleted_at IS NULL LIMIT 1',
      [id]
    );
    if (!existing) {
      return NextResponse.json(
        { status: false, message: 'Department not found.' },
        { status: 404, headers: NO_CACHE_HEADERS }
      );
    }

    const activeJobs = await queryOne(
      `SELECT COUNT(*) AS cnt FROM careers
       WHERE department_id = ? AND deleted_at IS NULL AND status != 'closed'`,
      [id]
    );
    if (Number(activeJobs?.cnt) > 0) {
      return NextResponse.json(
        {
          status: false,
          message: 'Cannot delete this department because it is linked to active job postings. Close or reassign those vacancies first.',
        },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    const activePositions = await queryOne(
      'SELECT COUNT(*) AS cnt FROM career_positions WHERE department_id = ? AND deleted_at IS NULL',
      [id]
    );
    if (Number(activePositions?.cnt) > 0) {
      return NextResponse.json(
        {
          status: false,
          message: 'Cannot delete this department while positions exist under it. Delete or move those positions first.',
        },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    const historicalRefs = await queryOne(
      `SELECT
        (SELECT COUNT(*) FROM careers WHERE department_id = ?) +
        (SELECT COUNT(*) FROM career_positions WHERE department_id = ?) +
        (SELECT COUNT(*) FROM careerform WHERE department_id = ?) AS cnt`,
      [id, id, id]
    );

    if (Number(historicalRefs?.cnt) > 0) {
      await query('UPDATE career_departments SET deleted_at = NOW(), is_active = 0 WHERE id = ?', [id]);
    } else {
      await deleteById('career_departments', id);
    }

    return NextResponse.json(
      { status: true, message: 'Department deleted successfully.' },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('DELETE career-departments error:', error);
    return NextResponse.json(
      { status: false, message: error.message },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
