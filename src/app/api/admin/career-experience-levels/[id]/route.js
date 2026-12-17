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
      'SELECT * FROM career_experience_levels WHERE id = ? AND deleted_at IS NULL LIMIT 1',
      [id]
    );
    if (!existing) {
      return NextResponse.json(
        { status: false, message: 'Experience level not found.' },
        { status: 404, headers: NO_CACHE_HEADERS }
      );
    }

    const body = await req.json();
    const targetName =
      body?.name !== undefined ? String(body.name || '').trim() : existing.name;
    const targetDeptId =
      body?.department_id !== undefined
        ? body.department_id
          ? Number(body.department_id)
          : null
        : existing.department_id;

    if (!targetName) {
      return NextResponse.json(
        { status: false, message: 'Experience level name cannot be empty.' },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    if (targetDeptId) {
      const dept = await queryOne(
        'SELECT id FROM career_departments WHERE id = ? AND deleted_at IS NULL LIMIT 1',
        [targetDeptId]
      );
      if (!dept) {
        return NextResponse.json(
          { status: false, message: 'Selected department does not exist.' },
          { status: 400, headers: NO_CACHE_HEADERS }
        );
      }
    }

    const dup = targetDeptId
      ? await queryOne(
          'SELECT id FROM career_experience_levels WHERE department_id = ? AND LOWER(TRIM(name)) = LOWER(?) AND id != ? AND deleted_at IS NULL LIMIT 1',
          [targetDeptId, targetName, id]
        )
      : await queryOne(
          'SELECT id FROM career_experience_levels WHERE department_id IS NULL AND LOWER(TRIM(name)) = LOWER(?) AND id != ? AND deleted_at IS NULL LIMIT 1',
          [targetName, id]
        );
    if (dup) {
      return NextResponse.json(
        { status: false, message: `Experience level "${targetName}" already exists in this scope.` },
        { status: 409, headers: NO_CACHE_HEADERS }
      );
    }

    const patch = {
      name: targetName,
      department_id: targetDeptId,
      updated_at: new Date(),
    };
    if (body?.sort_order !== undefined) {
      const parsed = parseInt(body.sort_order, 10);
      patch.sort_order = Number.isNaN(parsed) ? 0 : parsed;
    }
    if (body?.is_active !== undefined) {
      patch.is_active =
        body.is_active === 0 || body.is_active === false || body.is_active === '0' ? 0 : 1;
    }

    await update('career_experience_levels', patch, 'id = ?', [id]);
    const updated = await queryOne(
      `SELECT e.*, d.name AS department_name
       FROM career_experience_levels e
       LEFT JOIN career_departments d ON e.department_id = d.id
       WHERE e.id = ?`,
      [id]
    );

    return NextResponse.json(
      { status: true, message: 'Experience level updated successfully.', data: updated },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('PUT career-experience-levels error:', error);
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
      'SELECT * FROM career_experience_levels WHERE id = ? AND deleted_at IS NULL LIMIT 1',
      [id]
    );
    if (!existing) {
      return NextResponse.json(
        { status: false, message: 'Experience level not found.' },
        { status: 404, headers: NO_CACHE_HEADERS }
      );
    }

    const activeJobs = await queryOne(
      `SELECT COUNT(*) AS cnt FROM careers
       WHERE experience_level_id = ? AND deleted_at IS NULL AND status != 'closed'`,
      [id]
    );
    if (Number(activeJobs?.cnt) > 0) {
      return NextResponse.json(
        {
          status: false,
          message: 'Cannot delete this experience level because it is linked to active job postings.',
        },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    const historicalRefs = await queryOne(
      'SELECT COUNT(*) AS cnt FROM careers WHERE experience_level_id = ?',
      [id]
    );
    if (Number(historicalRefs?.cnt) > 0) {
      await query('UPDATE career_experience_levels SET deleted_at = NOW(), is_active = 0 WHERE id = ?', [id]);
    } else {
      await deleteById('career_experience_levels', id);
    }

    return NextResponse.json(
      { status: true, message: 'Experience level deleted successfully.' },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('DELETE career-experience-levels error:', error);
    return NextResponse.json(
      { status: false, message: error.message },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
