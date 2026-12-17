export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { query, queryOne } from '@/../backend/database/db.js';
import { authorizeRequest } from '@/../backend/middleware/auth.js';
import { ensureCareerSchema } from '@/../backend/helpers/career-schema.js';
import { deleteUploadedFile } from '@/../backend/helpers/upload.js';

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

export async function PUT(req, { params }) {
  try {
    const auth = await authorizeRequest(req, { permissions: ['career_applications.edit'] });
    if (!auth.allowed) return auth.response;

    await ensureCareerSchema();
    const { id } = await params;
    const body = await req.json();
    const status = String(body?.status || '').trim();

    if (!VALID_APP_STATUSES.includes(status)) {
      return NextResponse.json(
        { status: false, message: 'Invalid application status selected.' },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    const existing = await queryOne('SELECT id FROM careerform WHERE id = ? LIMIT 1', [id]);
    if (!existing) {
      return NextResponse.json(
        { status: false, message: 'Application not found.' },
        { status: 404, headers: NO_CACHE_HEADERS }
      );
    }

    await query('UPDATE careerform SET status = ?, updated_at = NOW() WHERE id = ?', [status, id]);

    return NextResponse.json(
      { status: true, message: 'Application status updated successfully.' },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('PUT admin career-applications error:', error);
    return NextResponse.json(
      { status: false, message: error.message },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

export async function DELETE(req, { params }) {
  try {
    const auth = await authorizeRequest(req, { permissions: ['career_applications.delete'] });
    if (!auth.allowed) return auth.response;

    await ensureCareerSchema();
    const { id } = await params;
    const existing = await queryOne('SELECT id, resume FROM careerform WHERE id = ? LIMIT 1', [id]);
    if (!existing) {
      return NextResponse.json(
        { status: false, message: 'Application not found.' },
        { status: 404, headers: NO_CACHE_HEADERS }
      );
    }

    await query('DELETE FROM careerform WHERE id = ?', [id]);
    if (existing.resume) {
      await deleteUploadedFile(existing.resume);
    }

    return NextResponse.json(
      { status: true, message: 'Application deleted successfully.' },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('DELETE admin career-applications error:', error);
    return NextResponse.json(
      { status: false, message: error.message },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
