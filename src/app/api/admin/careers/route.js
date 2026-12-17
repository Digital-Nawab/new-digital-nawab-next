export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { query, queryOne, insert } from '@/../backend/database/db.js';
import { authorizeRequest } from '@/../backend/middleware/auth.js';
import {
  ensureCareerSchema,
  formatCareerRecord,
  parseJsonArrayField,
} from '@/../backend/helpers/career-schema.js';

const NO_CACHE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  Pragma: 'no-cache',
  Expires: '0',
};

const VALID_JOB_TYPES = ['full-time', 'part-time', 'contract', 'internship'];
const VALID_WORK_MODES = ['onsite', 'remote', 'hybrid'];
const VALID_STATUSES = ['draft', 'published', 'closed'];

export async function validateAndPrepareCareerPayload(body, existing = null) {
  const department_id = body.department_id !== undefined
    ? (body.department_id ? Number(body.department_id) : null)
    : existing?.department_id || null;

  const position_id = body.position_id !== undefined
    ? (body.position_id ? Number(body.position_id) : null)
    : existing?.position_id || null;

  const experience_level_id = body.experience_level_id !== undefined
    ? (body.experience_level_id ? Number(body.experience_level_id) : null)
    : existing?.experience_level_id || null;

  if (!department_id) {
    return { error: 'Please select a Department.' };
  }
  const dept = await queryOne(
    'SELECT id, name, is_active FROM career_departments WHERE id = ? AND deleted_at IS NULL LIMIT 1',
    [department_id]
  );
  if (!dept) {
    return { error: 'Selected department does not exist.' };
  }

  if (!position_id) {
    return { error: 'Please select a Position.' };
  }
  const pos = await queryOne(
    'SELECT id, name, department_id, is_active FROM career_positions WHERE id = ? AND deleted_at IS NULL LIMIT 1',
    [position_id]
  );
  if (!pos) {
    return { error: 'Selected position does not exist.' };
  }
  if (Number(pos.department_id) !== Number(department_id)) {
    return { error: 'Selected position does not belong to the chosen department.' };
  }

  if (!experience_level_id) {
    return { error: 'Please select an Experience Level.' };
  }
  const expLevel = await queryOne(
    'SELECT id, name, department_id FROM career_experience_levels WHERE id = ? AND deleted_at IS NULL LIMIT 1',
    [experience_level_id]
  );
  if (!expLevel) {
    return { error: 'Selected experience level does not exist.' };
  }
  if (expLevel.department_id && Number(expLevel.department_id) !== Number(department_id)) {
    return { error: 'Selected experience level does not belong to the chosen department.' };
  }

  const rawMin = body.min_experience;
  const rawMax = body.max_experience;
  const min_experience =
    rawMin !== undefined && rawMin !== null && String(rawMin).trim() !== ''
      ? Number(rawMin)
      : null;
  const max_experience =
    rawMax !== undefined && rawMax !== null && String(rawMax).trim() !== ''
      ? Number(rawMax)
      : null;

  if (min_experience !== null && (Number.isNaN(min_experience) || min_experience < 0)) {
    return { error: 'Minimum experience must be a valid non-negative number.' };
  }
  if (max_experience !== null && (Number.isNaN(max_experience) || max_experience < 0)) {
    return { error: 'Maximum experience must be a valid non-negative number.' };
  }
  if (min_experience !== null && max_experience !== null && min_experience > max_experience) {
    return { error: 'Minimum experience cannot be greater than maximum experience.' };
  }

  const city = String(body.city ?? existing?.city ?? '').trim();
  if (!city) {
    return { error: 'City / Location is required.' };
  }

  const job_type = VALID_JOB_TYPES.includes(body.job_type)
    ? body.job_type
    : existing?.job_type || 'full-time';
  const work_mode = VALID_WORK_MODES.includes(body.work_mode)
    ? body.work_mode
    : existing?.work_mode || 'onsite';
  const status = VALID_STATUSES.includes(body.status)
    ? body.status
    : existing?.status || 'draft';

  const about_role = String(body.about_role ?? existing?.about_role ?? '').trim();
  if (!about_role) {
    return { error: 'About Role description is required.' };
  }

  const title = String(body.title ?? '').trim() || pos.name;
  const desig = pos.name;

  const responsibilities = parseJsonArrayField(body.responsibilities, existing ? parseJsonArrayField(existing.responsibilities, []) : []);
  const required_skills = parseJsonArrayField(body.required_skills, existing ? parseJsonArrayField(existing.required_skills, []) : []);
  const qualifications = parseJsonArrayField(
    body.qualifications !== undefined ? body.qualifications : body.requirements,
    existing ? parseJsonArrayField(existing.qualifications || existing.requirements, []) : []
  );
  const benefits_perks = parseJsonArrayField(body.benefits_perks, existing ? parseJsonArrayField(existing.benefits_perks, []) : []);

  const parsedOpenings = parseInt(body.openings_count ?? existing?.openings_count ?? 1, 10);
  const openings_count = Number.isNaN(parsedOpenings) || parsedOpenings < 1 ? 1 : parsedOpenings;

  const salary_range =
    body.salary_range !== undefined
      ? String(body.salary_range || '').trim() || null
      : existing?.salary_range || null;

  const application_deadline =
    body.application_deadline !== undefined
      ? String(body.application_deadline || '').trim() || null
      : existing?.application_deadline || null;

  return {
    data: {
      department_id,
      position_id,
      experience_level_id,
      min_experience,
      max_experience,
      desig,
      title,
      city,
      job_type,
      work_mode,
      about_role,
      responsibilities: JSON.stringify(responsibilities),
      required_skills: JSON.stringify(required_skills),
      qualifications: JSON.stringify(qualifications),
      requirements: JSON.stringify(qualifications),
      benefits_perks: JSON.stringify(benefits_perks),
      openings_count,
      salary_range,
      application_deadline,
      status,
    },
  };
}

export async function GET(req) {
  try {
    const auth = await authorizeRequest(req, { permissions: ['career.view'] });
    if (!auth.allowed) return auth.response;

    await ensureCareerSchema();
    const { searchParams } = new URL(req.url);
    const departmentId = searchParams.get('department_id');
    const positionId = searchParams.get('position_id');
    const experienceLevelId = searchParams.get('experience_level_id');
    const status = searchParams.get('status');
    const search = (searchParams.get('search') || '').trim();

    let sql = `
      SELECT c.*,
        d.name AS department_name,
        p.name AS position_name,
        e.name AS experience_level_name,
        (SELECT COUNT(*) FROM careerform cf WHERE cf.career_id = c.id) AS applications_count
      FROM careers c
      LEFT JOIN career_departments d ON c.department_id = d.id AND d.deleted_at IS NULL
      LEFT JOIN career_positions p ON c.position_id = p.id AND p.deleted_at IS NULL
      LEFT JOIN career_experience_levels e ON c.experience_level_id = e.id AND e.deleted_at IS NULL
      WHERE c.deleted_at IS NULL
    `;
    const params = [];

    if (departmentId) {
      sql += ' AND c.department_id = ?';
      params.push(Number(departmentId));
    }
    if (positionId) {
      sql += ' AND c.position_id = ?';
      params.push(Number(positionId));
    }
    if (experienceLevelId) {
      sql += ' AND c.experience_level_id = ?';
      params.push(Number(experienceLevelId));
    }
    if (status && VALID_STATUSES.includes(status)) {
      sql += ' AND c.status = ?';
      params.push(status);
    }
    if (search) {
      const q = `%${search.toLowerCase()}%`;
      sql += ' AND (LOWER(c.title) LIKE ? OR LOWER(c.desig) LIKE ? OR LOWER(c.city) LIKE ? OR LOWER(COALESCE(d.name, "")) LIKE ? OR LOWER(COALESCE(p.name, "")) LIKE ?)';
      params.push(q, q, q, q, q);
    }

    sql += ' ORDER BY c.id DESC';
    const rows = await query(sql, params);

    return NextResponse.json(
      { status: true, data: rows.map(formatCareerRecord) },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('GET admin careers error:', error);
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
    const validated = await validateAndPrepareCareerPayload(body, null);
    if (validated.error) {
      return NextResponse.json(
        { status: false, message: validated.error },
        { status: 400, headers: NO_CACHE_HEADERS }
      );
    }

    const now = new Date();
    const newId = await insert('careers', {
      ...validated.data,
      created_at: now,
      updated_at: now,
    });

    const created = await queryOne(
      `SELECT c.*, d.name AS department_name, p.name AS position_name, e.name AS experience_level_name,
        0 AS applications_count
       FROM careers c
       LEFT JOIN career_departments d ON c.department_id = d.id
       LEFT JOIN career_positions p ON c.position_id = p.id
       LEFT JOIN career_experience_levels e ON c.experience_level_id = e.id
       WHERE c.id = ?`,
      [newId]
    );

    return NextResponse.json(
      {
        status: true,
        message: 'Job posting created successfully.',
        data: formatCareerRecord(created),
      },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('POST admin careers error:', error);
    return NextResponse.json(
      { status: false, message: error.message },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
