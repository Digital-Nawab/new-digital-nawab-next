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
      'SELECT * FROM career_positions WHERE id = ? AND deleted_at IS NULL LIMIT 1',
      [id]
    );
    if (!existing) {
      return NextResponse.json(
        { status: false, message: 'Position not found.' },
        { status: 404, headers: NO_CACHE_HEADERS }
      );
    }

    const body = await req.json();
    const targetDeptId = body?.department_id !== undefined ? Number(body.department_id) : existing.department_id;
    const targetName = body?.name !== undefined ? String(body.name || '').trim() : existing.name;

    if (!targetDeptId) {
      return NextResponse.json(
        { status: false, message: 'Department is required.' },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }
    if (!targetName) {
      return NextResponse.json(
        { status: false, message: 'Position name cannot be empty.' },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    const dept = await queryOne(
      'SELECT id, name FROM career_departments WHERE id = ? AND deleted_at IS NULL LIMIT 1',
      [targetDeptId]
    );
    if (!dept) {
      return NextResponse.json(
        { status: false, message: 'Selected department does not exist.' },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    const dup = await queryOne(
      `SELECT id FROM career_positions
       WHERE department_id = ? AND LOWER(TRIM(name)) = LOWER(?) AND id != ? AND deleted_at IS NULL
       LIMIT 1`,
      [targetDeptId, targetName, id]
    );
    if (dup) {
      return NextResponse.json(
        { status: false, message: `Position "${targetName}" already exists in ${dept.name}.` },
        { status: 409, headers: NO_CACHE_HEADERS }
      );
    }

    const patch = {
      department_id: targetDeptId,
      name: targetName,
      updated_at: new Date(),
    };
    if (body?.is_active !== undefined) {
      patch.is_active = body.is_active === 0 || body.is_active === false || body.is_active === '0' ? 0 : 1;
    }

    await update('career_positions', patch, 'id = ?', [id]);
    const updated = await queryOne(
      `SELECT p.*, d.name AS department_name
       FROM career_positions p
       INNER JOIN career_departments d ON p.department_id = d.id
       WHERE p.id = ?`,
      [id]
    );

    return NextResponse.json(
      { status: true, message: 'Position updated successfully.', data: updated },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('PUT career-positions error:', error);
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
      'SELECT * FROM career_positions WHERE id = ? AND deleted_at IS NULL LIMIT 1',
      [id]
    );
    if (!existing) {
      return NextResponse.json(
        { status: false, message: 'Position not found.' },
        { status: 404, headers: NO_CACHE_HEADERS }
      );
    }

    const activeJobs = await queryOne(
      `SELECT COUNT(*) AS cnt FROM careers
       WHERE position_id = ? AND deleted_at IS NULL AND status != 'closed'`,
      [id]
    );
    if (Number(activeJobs?.cnt) > 0) {
      return NextResponse.json(
        {
          status: false,
          message: 'Cannot delete this position because it is linked to active job postings. Close or update those vacancies first.',
        },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    const historicalRefs = await queryOne(
      `SELECT
        (SELECT COUNT(*) FROM careers WHERE position_id = ?) +
        (SELECT COUNT(*) FROM careerform WHERE position_id = ?) AS cnt`,
      [id, id]
    );

    if (Number(historicalRefs?.cnt) > 0) {
      await query('UPDATE career_positions SET deleted_at = NOW(), is_active = 0 WHERE id = ?', [id]);
    } else {
      await deleteById('career_positions', id);
    }

    return NextResponse.json(
      { status: true, message: 'Position deleted successfully.' },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('DELETE career-positions error:', error);
    return NextResponse.json(
      { status: false, message: error.message },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
