export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { query, queryOne, update, deleteById } from '@/../backend/database/db.js';
import { authorizeRequest } from '@/../backend/middleware/auth.js';
import { ensureCareerSchema, formatCareerRecord } from '@/../backend/helpers/career-schema.js';
import { validateAndPrepareCareerPayload } from '../route.js';

const NO_CACHE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

export async function GET(req, { params }) {
  try {
    const auth = await authorizeRequest(req, { permissions: ['career.view'] });
    if (!auth.allowed) return auth.response;

    await ensureCareerSchema();
    const { id } = await params;

    const item = await queryOne(
      `SELECT c.*, d.name AS department_name, p.name AS position_name, e.name AS experience_level_name,
        (SELECT COUNT(*) FROM careerform cf WHERE cf.career_id = c.id) AS applications_count
       FROM careers c
       LEFT JOIN career_departments d ON c.department_id = d.id
       LEFT JOIN career_positions p ON c.position_id = p.id
       LEFT JOIN career_experience_levels e ON c.experience_level_id = e.id
       WHERE c.id = ? AND c.deleted_at IS NULL LIMIT 1`,
      [id]
    );

    if (!item) {
      return NextResponse.json(
        { status: false, message: 'Job posting not found.' },
        { status: 404, headers: NO_CACHE_HEADERS }
      );
    }

    return NextResponse.json(
      { status: true, data: formatCareerRecord(item) },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('GET admin career error:', error);
    return NextResponse.json(
      { status: false, message: error.message },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

export async function PUT(req, { params }) {
  try {
    const auth = await authorizeRequest(req, { permissions: ['career.edit'] });
    if (!auth.allowed) return auth.response;

    await ensureCareerSchema();
    const { id } = await params;

    const existing = await queryOne(
      'SELECT * FROM careers WHERE id = ? AND deleted_at IS NULL LIMIT 1',
      [id]
    );
    if (!existing) {
      return NextResponse.json(
        { status: false, message: 'Job posting not found.' },
        { status: 404, headers: NO_CACHE_HEADERS }
      );
    }

    const body = await req.json();

    // Support quick status-only updates from the table
    if (
      Object.keys(body).length === 1 &&
      body.status !== undefined &&
      ['draft', 'published', 'closed'].includes(body.status)
    ) {
      await update(
        'careers',
        { status: body.status, updated_at: new Date() },
        'id = ?',
        [id]
      );
    } else {
      const validated = await validateAndPrepareCareerPayload(body, existing);
      if (validated.error) {
        return NextResponse.json(
          { status: false, message: validated.error },
          { status: 400, headers: NO_CACHE_HEADERS }
        );
      }

      await update(
        'careers',
        { ...validated.data, updated_at: new Date() },
        'id = ?',
        [id]
      );
    }

    const updated = await queryOne(
      `SELECT c.*, d.name AS department_name, p.name AS position_name, e.name AS experience_level_name,
        (SELECT COUNT(*) FROM careerform cf WHERE cf.career_id = c.id) AS applications_count
       FROM careers c
       LEFT JOIN career_departments d ON c.department_id = d.id
       LEFT JOIN career_positions p ON c.position_id = p.id
       LEFT JOIN career_experience_levels e ON c.experience_level_id = e.id
       WHERE c.id = ?`,
      [id]
    );

    return NextResponse.json(
      {
        status: true,
        message: 'Job posting updated successfully.',
        data: formatCareerRecord(updated),
      },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('PUT admin career error:', error);
    return NextResponse.json(
      { status: false, message: error.message },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

export async function POST(req, ctx) {
  return PUT(req, ctx);
}

export async function DELETE(req, { params }) {
  try {
    const auth = await authorizeRequest(req, { permissions: ['career.delete'] });
    if (!auth.allowed) return auth.response;

    await ensureCareerSchema();
    const { id } = await params;

    const existing = await queryOne(
      'SELECT * FROM careers WHERE id = ? AND deleted_at IS NULL LIMIT 1',
      [id]
    );
    if (!existing) {
      return NextResponse.json(
        { status: false, message: 'Job posting not found.' },
        { status: 404, headers: NO_CACHE_HEADERS }
      );
    }

    const apps = await queryOne(
      'SELECT COUNT(*) AS cnt FROM careerform WHERE career_id = ?',
      [id]
    );

    if (Number(apps?.cnt) > 0) {
      // Preserve existing candidate applications and resumes by soft-deleting
      await query(
        "UPDATE careers SET deleted_at = NOW(), status = 'closed', updated_at = NOW() WHERE id = ?",
        [id]
      );
    } else {
      await deleteById('careers', id);
    }

    return NextResponse.json(
      { status: true, message: 'Job posting deleted successfully.' },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('DELETE admin career error:', error);
    return NextResponse.json(
      { status: false, message: error.message },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
