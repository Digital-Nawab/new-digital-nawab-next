export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { query, queryOne } from '@/../backend/database/db.js';
import { ensureRbacSetup } from '@/../backend/helpers/rbac-setup.js';
import { authorizeRequest } from '@/../backend/middleware/auth.js';

export async function GET(req, { params }) {
  try {
    await ensureRbacSetup();
    const auth = await authorizeRequest(req, { permissions: ['permissions.view'] });
    if (!auth.allowed) return auth.response;

    const { id } = await params;
    const perm = await queryOne('SELECT * FROM permissions WHERE id = ?', [id]);
    if (!perm) {
      return NextResponse.json({ status: false, message: 'Permission not found' }, { status: 404 });
    }

    const assignedRoles = await query(
      `SELECT r.id, r.name
       FROM role_has_permissions rhp
       JOIN roles r ON rhp.role_id = r.id
       WHERE rhp.permission_id = ?`,
      [id]
    );

    return NextResponse.json({
      status: true,
      data: { ...perm, assigned_roles: assignedRoles },
    });
  } catch (error) {
    return NextResponse.json({ status: false, message: error.message }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    await ensureRbacSetup();
    const auth = await authorizeRequest(req, { permissions: ['permissions.edit'] });
    if (!auth.allowed) return auth.response;

    const { id } = await params;
    const existing = await queryOne('SELECT * FROM permissions WHERE id = ?', [id]);
    if (!existing) {
      return NextResponse.json({ status: false, message: 'Permission not found' }, { status: 404 });
    }

    const body = await req.json();
    const rawName = body?.name !== undefined ? String(body.name).trim().toLowerCase() : existing.name;
    const moduleName =
      body?.module !== undefined
        ? String(body.module).trim().toLowerCase()
        : rawName.includes('.')
        ? rawName.split('.')[0]
        : existing.module;
    const actionName =
      body?.action !== undefined
        ? String(body.action).trim().toLowerCase()
        : rawName.includes('.')
        ? rawName.split('.').slice(1).join('.')
        : existing.action;
    const description =
      body?.description !== undefined
        ? body.description
          ? String(body.description).trim()
          : null
        : existing.description;

    if (!rawName || !/^[a-z0-9_.-]+$/.test(rawName)) {
      return NextResponse.json(
        { status: false, message: 'Valid permission key is required.' },
        { status: 400 }
      );
    }

    const duplicate = await query(
      'SELECT id FROM permissions WHERE LOWER(name) = LOWER(?) AND id != ? LIMIT 1',
      [rawName, id]
    );
    if (duplicate.length > 0) {
      return NextResponse.json(
        { status: false, message: `Permission "${rawName}" already exists.` },
        { status: 409 }
      );
    }

    await query(
      'UPDATE permissions SET name = ?, module = ?, action = ?, description = ?, updated_at = NOW() WHERE id = ?',
      [rawName, moduleName, actionName, description, id]
    );

    return NextResponse.json({ status: true, message: 'Permission updated successfully' });
  } catch (error) {
    return NextResponse.json({ status: false, message: error.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    await ensureRbacSetup();
    const auth = await authorizeRequest(req, { permissions: ['permissions.delete'] });
    if (!auth.allowed) return auth.response;

    const { id } = await params;
    const existing = await queryOne('SELECT * FROM permissions WHERE id = ?', [id]);
    if (!existing) {
      return NextResponse.json({ status: false, message: 'Permission not found' }, { status: 404 });
    }

    await query('DELETE FROM role_has_permissions WHERE permission_id = ?', [id]);
    await query('DELETE FROM model_has_permissions WHERE permission_id = ?', [id]);
    await query('DELETE FROM permissions WHERE id = ?', [id]);

    return NextResponse.json({ status: true, message: 'Permission deleted successfully' });
  } catch (error) {
    return NextResponse.json({ status: false, message: error.message }, { status: 500 });
  }
}
