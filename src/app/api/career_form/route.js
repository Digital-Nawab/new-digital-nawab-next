export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { insert, queryOne } from '@/../backend/database/db.js';
import { saveUploadFile } from '@/../backend/helpers/upload.js';
import { ensureCareerSchema } from '@/../backend/helpers/career-schema.js';

function extractSkills(formData) {
  const indexedSkills = [];
  for (const [key, val] of formData.entries()) {
    if (/^skills\[\d+\]$/.test(key) && typeof val === 'string' && val.trim()) {
      indexedSkills.push(val.trim());
    }
  }
  if (indexedSkills.length > 0) {
    return JSON.stringify(indexedSkills);
  }

  const rawSkills = formData.get('skills');
  if (typeof rawSkills === 'string' && rawSkills.trim()) {
    try {
      const parsed = JSON.parse(rawSkills);
      if (Array.isArray(parsed)) {
        return JSON.stringify(parsed.map((s) => String(s).trim()).filter(Boolean));
      }
    } catch {
      const split = rawSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      return JSON.stringify(split);
    }
  }

  return JSON.stringify([]);
}

export async function POST(req) {
  try {
    await ensureCareerSchema();
    const formData = await req.formData();
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const address = String(formData.get('address') || '').trim();
    const contact_number = String(
      formData.get('contact_number') || formData.get('phone') || ''
    ).trim();

    if (!name || !email) {
      return NextResponse.json(
        { status: false, message: 'Full Name and Email Address are required.' },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { status: false, message: 'Please enter a valid Email Address.' },
        { status: 400 }
      );
    }

    const cleanContact = contact_number.replace(/\D/g, '');
    if (cleanContact.length < 10 || cleanContact.length > 12) {
      return NextResponse.json(
        { status: false, message: 'Contact Number must be 10 to 12 digits.' },
        { status: 400 }
      );
    }

    if (!address) {
      return NextResponse.json(
        { status: false, message: 'Current Location / City is required.' },
        { status: 400 }
      );
    }

    // Years of experience is OPTIONAL; 0 and decimal values (e.g. 0.5, 1.5) are valid
    const rawExp = formData.get('year_of_experience');
    let year_of_experience = null;
    if (rawExp !== null && rawExp !== undefined && String(rawExp).trim() !== '') {
      const parsedExp = Number(String(rawExp).trim());
      if (Number.isNaN(parsedExp) || parsedExp < 0) {
        return NextResponse.json(
          { status: false, message: 'Years of Experience must be 0 or a positive number.' },
          { status: 400 }
        );
      }
      year_of_experience = Math.round(parsedExp * 10) / 10;
    }

    // Resume upload validation
    const resumeFile = formData.get('resume');
    if (!resumeFile || typeof resumeFile === 'string' || resumeFile.size === 0) {
      return NextResponse.json(
        { status: false, message: 'Please upload your resume (PDF, DOC, or DOCX, max 2MB).' },
        { status: 400 }
      );
    }
    if (resumeFile.size > 2 * 1024 * 1024) {
      return NextResponse.json(
        { status: false, message: 'Resume file size must be less than 2MB.' },
        { status: 400 }
      );
    }
    const lowerName = (resumeFile.name || '').toLowerCase();
    const validExt =
      lowerName.endsWith('.pdf') || lowerName.endsWith('.doc') || lowerName.endsWith('.docx');
    const validMimes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    if (!validExt && !validMimes.includes(resumeFile.type)) {
      return NextResponse.json(
        { status: false, message: 'Resume must be a PDF or Word document (.pdf, .doc, .docx).' },
        { status: 400 }
      );
    }

    // Validate Job / Department / Position relational integrity
    const rawCareerId = formData.get('career_id');
    const requestedCareerId =
      rawCareerId && String(rawCareerId).trim() !== '' ? Number(rawCareerId) : null;
    const rawDeptId = formData.get('department_id');
    const requestedDeptId =
      rawDeptId && String(rawDeptId).trim() !== '' ? Number(rawDeptId) : null;
    const rawPosId = formData.get('position_id');
    const requestedPosId =
      rawPosId && String(rawPosId).trim() !== '' ? Number(rawPosId) : null;

    let resolvedJob = null;

    if (requestedCareerId) {
      resolvedJob = await queryOne(
        `SELECT c.id, c.desig, c.title, c.department_id, c.position_id,
          d.name AS department_name, d.is_active AS department_is_active, d.deleted_at AS department_deleted_at,
          p.name AS position_name, p.department_id AS position_department_id, p.is_active AS position_is_active, p.deleted_at AS position_deleted_at
         FROM careers c
         LEFT JOIN career_departments d ON c.department_id = d.id
         LEFT JOIN career_positions p ON c.position_id = p.id
         WHERE c.id = ? AND c.deleted_at IS NULL AND c.status = 'published'
         LIMIT 1`,
        [requestedCareerId]
      );
      if (!resolvedJob) {
        return NextResponse.json(
          { status: false, message: 'Selected job vacancy is no longer active or does not exist.' },
          { status: 400 }
        );
      }

      if (resolvedJob.department_id) {
        if (!resolvedJob.department_is_active || resolvedJob.department_deleted_at) {
          return NextResponse.json(
            { status: false, message: 'Department for this vacancy is inactive.' },
            { status: 400 }
          );
        }
        if (requestedDeptId && Number(requestedDeptId) !== Number(resolvedJob.department_id)) {
          return NextResponse.json(
            { status: false, message: 'Selected department does not match this vacancy.' },
            { status: 400 }
          );
        }
      }

      if (resolvedJob.position_id) {
        if (!resolvedJob.position_is_active || resolvedJob.position_deleted_at) {
          return NextResponse.json(
            { status: false, message: 'Position for this vacancy is inactive.' },
            { status: 400 }
          );
        }
        if (
          resolvedJob.department_id &&
          Number(resolvedJob.position_department_id) !== Number(resolvedJob.department_id)
        ) {
          return NextResponse.json(
            { status: false, message: 'Position does not belong to the selected department.' },
            { status: 400 }
          );
        }
        if (requestedPosId && Number(requestedPosId) !== Number(resolvedJob.position_id)) {
          return NextResponse.json(
            { status: false, message: 'Selected position does not match this vacancy.' },
            { status: 400 }
          );
        }
      }
    } else if (requestedDeptId || requestedPosId) {
      if (!requestedDeptId || !requestedPosId) {
        return NextResponse.json(
          { status: false, message: 'Please select both Department and Position.' },
          { status: 400 }
        );
      }

      const dept = await queryOne(
        'SELECT id, name FROM career_departments WHERE id = ? AND is_active = 1 AND deleted_at IS NULL LIMIT 1',
        [requestedDeptId]
      );
      if (!dept) {
        return NextResponse.json(
          { status: false, message: 'Selected department is inactive or does not exist.' },
          { status: 400 }
        );
      }

      const pos = await queryOne(
        'SELECT id, name, department_id FROM career_positions WHERE id = ? AND is_active = 1 AND deleted_at IS NULL LIMIT 1',
        [requestedPosId]
      );
      if (!pos || Number(pos.department_id) !== Number(dept.id)) {
        return NextResponse.json(
          { status: false, message: 'Selected position does not belong to the selected department.' },
          { status: 400 }
        );
      }

      resolvedJob = await queryOne(
        `SELECT c.id, c.desig, c.title, c.department_id, c.position_id,
          d.name AS department_name, p.name AS position_name
         FROM careers c
         INNER JOIN career_departments d ON c.department_id = d.id
         INNER JOIN career_positions p ON c.position_id = p.id
         WHERE c.department_id = ? AND c.position_id = ? AND c.deleted_at IS NULL AND c.status = 'published'
         ORDER BY c.id DESC
         LIMIT 1`,
        [requestedDeptId, requestedPosId]
      );
      if (!resolvedJob) {
        return NextResponse.json(
          { status: false, message: 'No published vacancy is currently open for this department and position.' },
          { status: 400 }
        );
      }
    } else {
      resolvedJob = await queryOne(
        `SELECT c.id, c.desig, c.title, c.department_id, c.position_id,
          d.name AS department_name, p.name AS position_name
         FROM careers c
         LEFT JOIN career_departments d ON c.department_id = d.id
         LEFT JOIN career_positions p ON c.position_id = p.id
         WHERE c.deleted_at IS NULL AND c.status = 'published'
         ORDER BY c.id DESC
         LIMIT 1`
      );
    }

    if (!resolvedJob) {
      return NextResponse.json(
        { status: false, message: 'No active published job posting found to attach this application.' },
        { status: 400 }
      );
    }

    const skills = extractSkills(formData);
    let project_link = String(formData.get('project_link') || '').trim();
    if (project_link) {
      if (!/^https?:\/\//i.test(project_link)) {
        project_link = `https://${project_link}`;
      }
    } else {
      project_link = 'https://digitalnawab.com';
    }
    const message = String(formData.get('message') || '').trim();

    const resumePath = await saveUploadFile(resumeFile, 'assets/resumes', `resume-${name}`);

    const now = new Date();
    const id = await insert('careerform', {
      name,
      email,
      address,
      year_of_experience,
      career_id: resolvedJob.id,
      department_id: resolvedJob.department_id || null,
      position_id: resolvedJob.position_id || null,
      department_name: resolvedJob.department_name || null,
      position_name: resolvedJob.position_name || resolvedJob.desig || resolvedJob.title || null,
      resume: resumePath,
      contact_number: cleanContact,
      skills,
      project_link,
      message,
      status: 'new',
      applied_at: now,
      created_at: now,
      updated_at: now,
    });

    return NextResponse.json({
      status: true,
      message: 'Application submitted successfully',
      id,
      career_id: resolvedJob.id,
      department_id: resolvedJob.department_id || null,
      position_id: resolvedJob.position_id || null,
      department: resolvedJob.department_name || '',
      position: resolvedJob.position_name || resolvedJob.desig || '',
    });
  } catch (error) {
    console.error('career_form error:', error);
    return NextResponse.json({ status: false, message: error.message }, { status: 500 });
  }
}
