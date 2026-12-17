export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { query, insert } from '@/../backend/database/db.js';
import { ensureRbacSetup } from '@/../backend/helpers/rbac-setup.js';
import { authorizeRequest } from '@/../backend/middleware/auth.js';

export async function GET(req) {
  try {
    await ensureRbacSetup();
    const auth = await authorizeRequest(req, {
      permissions: ['permissions.view', 'roles.create', 'roles.edit', 'roles.view'],
    });
    if (!auth.allowed) return auth.response;

    const perms = await query(
      'SELECT * FROM permissions ORDER BY COALESCE(module, name) ASC, id ASC'
    );
    const roleLinks = await query(
      `SELECT rhp.permission_id, r.id as role_id, r.name as role_name
       FROM role_has_permissions rhp
       JOIN roles r ON rhp.role_id = r.id
       ORDER BY r.is_system DESC, r.id ASC`
    );

    const data = perms.map((p) => {
      const assignedRoles = roleLinks
        .filter((rl) => rl.permission_id === p.id)
        .map((rl) => ({ id: rl.role_id, name: rl.role_name }));
      return {
        ...p,
        assigned_roles: assignedRoles,
      };
    });

    return NextResponse.json({ status: true, data });
  } catch (error) {
    return NextResponse.json({ status: false, message: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await ensureRbacSetup();
    const auth = await authorizeRequest(req, { permissions: ['permissions.create'] });
    if (!auth.allowed) return auth.response;

    const body = await req.json();
    const rawName = String(body?.name || '').trim().toLowerCase();
    const moduleName = body?.module
      ? String(body.module).trim().toLowerCase()
      : rawName.includes('.')
      ? rawName.split('.')[0]
      : 'general';
    const actionName = body?.action
      ? String(body.action).trim().toLowerCase()
      : rawName.includes('.')
      ? rawName.split('.').slice(1).join('.')
      : 'manage';
    const name = rawName || `${moduleName}.${actionName}`;
    const description = body?.description ? String(body.description).trim() : null;

    if (!name || !/^[a-z0-9_.-]+$/.test(name)) {
      return NextResponse.json(
        { status: false, message: 'Valid permission key is required (e.g. gallery.view).' },
        { status: 400 }
      );
    }

    const existing = await query('SELECT id FROM permissions WHERE LOWER(name) = LOWER(?) LIMIT 1', [name]);
    if (existing.length > 0) {
      return NextResponse.json(
        { status: false, message: `Permission "${name}" already exists.` },
        { status: 409 }
      );
    }

    const id = await insert('permissions', {
      name,
      guard_name: 'web',
      module: moduleName,
      action: actionName,
      description,
      created_at: new Date(),
      updated_at: new Date(),
    });

    // Automatically grant new permission to Super Admin role
    const [superAdminRole] = await query(
      "SELECT id FROM roles WHERE LOWER(name) = 'super admin' LIMIT 1"
    );
    if (superAdminRole) {
      await query(
        'INSERT IGNORE INTO role_has_permissions (permission_id, role_id) VALUES (?, ?)',
        [id, superAdminRole.id]
      );
    }

    return NextResponse.json({ status: true, message: 'Permission created successfully', id });
  } catch (error) {
    return NextResponse.json({ status: false, message: error.message }, { status: 500 });
  }
}
