export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { query, queryOne } from '@/../backend/database/db.js';
import { ensureRbacSetup } from '@/../backend/helpers/rbac-setup.js';
import { authorizeRequest } from '@/../backend/middleware/auth.js';
import { isSuperAdminUser } from '@/lib/rbac';

const RESTRICTED_PREFIXES = ['roles.', 'permissions.'];

export async function GET(req, { params }) {
  try {
    await ensureRbacSetup();
    const auth = await authorizeRequest(req, { permissions: ['roles.view'] });
    if (!auth.allowed) return auth.response;

    const { id } = await params;
    const role = await queryOne('SELECT * FROM roles WHERE id = ?', [id]);
    if (!role) {
      return NextResponse.json({ status: false, message: 'Role not found' }, { status: 404 });
    }

    const perms = await query(
      `SELECT p.name
       FROM role_has_permissions rhp
       JOIN permissions p ON rhp.permission_id = p.id
       WHERE rhp.role_id = ?`,
      [id]
    );

    const assignedUsers = await query(
      `SELECT u.id, u.name, u.email, u.is_active
       FROM model_has_roles mhr
       JOIN users u ON u.id = mhr.model_id
       WHERE mhr.role_id = ?
       ORDER BY u.id ASC`,
      [id]
    );

    return NextResponse.json({
      status: true,
      data: {
        ...role,
        is_active: role.is_active === 0 ? 0 : 1,
        is_system: Boolean(role.is_system),
        permissions: perms.map((p) => p.name),
        users: assignedUsers,
        users_count: assignedUsers.length,
      },
    });
  } catch (error) {
    return NextResponse.json({ status: false, message: error.message }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    await ensureRbacSetup();
    const auth = await authorizeRequest(req, { permissions: ['roles.edit'] });
    if (!auth.allowed) return auth.response;

    const { id } = await params;
    const existingRole = await queryOne('SELECT * FROM roles WHERE id = ?', [id]);
    if (!existingRole) {
      return NextResponse.json({ status: false, message: 'Role not found' }, { status: 404 });
    }

    const callerIsSuperAdmin = isSuperAdminUser(auth.user);
    const isTargetSuperAdmin = String(existingRole.name).toLowerCase() === 'super admin';

    if (isTargetSuperAdmin && !callerIsSuperAdmin) {
      return NextResponse.json(
        { status: false, message: 'Only Super Admin can modify the Super Admin role.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const name = body?.name !== undefined ? String(body.name).trim() : existingRole.name;
    const description =
      body?.description !== undefined
        ? body.description
          ? String(body.description).trim()
          : null
        : existingRole.description;
    const isActive =
      body?.is_active !== undefined
        ? body.is_active === 0 || body.is_active === false || body.is_active === '0'
          ? 0
          : 1
        : existingRole.is_active;
    const permissions = Array.isArray(body?.permissions) ? body.permissions : null;

    if (!name) {
      return NextResponse.json({ status: false, message: 'Role name is required' }, { status: 400 });
    }

    if (isTargetSuperAdmin && name.toLowerCase() !== 'super admin') {
      return NextResponse.json(
        { status: false, message: 'Cannot rename the reserved Super Admin role.' },
        { status: 400 }
      );
    }

    if (isTargetSuperAdmin && isActive === 0) {
      return NextResponse.json(
        { status: false, message: 'Cannot deactivate the Super Admin role.' },
        { status: 400 }
      );
    }

    if (existingRole.is_system && name.toLowerCase() !== existingRole.name.toLowerCase()) {
      return NextResponse.json(
        { status: false, message: `System role "${existingRole.name}" cannot be renamed.` },
        { status: 400 }
      );
    }

    const duplicate = await query(
      'SELECT id FROM roles WHERE LOWER(name) = LOWER(?) AND id != ? LIMIT 1',
      [name, id]
    );
    if (duplicate.length > 0) {
      return NextResponse.json(
        { status: false, message: `Role "${name}" already exists.` },
        { status: 409 }
      );
    }

    if (permissions && !callerIsSuperAdmin) {
      const hasRestricted = permissions.some((p) =>
        RESTRICTED_PREFIXES.some((prefix) => String(p).startsWith(prefix))
      );
      if (hasRestricted) {
        return NextResponse.json(
          { status: false, message: 'Only Super Admin can assign Role or Permission management rights.' },
          { status: 403 }
        );
      }
    }

    await query(
      'UPDATE roles SET name = ?, description = ?, is_active = ?, updated_at = NOW() WHERE id = ?',
      [name, description, isActive, id]
    );

    if (permissions && !isTargetSuperAdmin) {
      await query('DELETE FROM role_has_permissions WHERE role_id = ?', [id]);
      for (const permName of new Set(permissions)) {
        const [p] = await query('SELECT id FROM permissions WHERE name = ? LIMIT 1', [permName]);
        if (p) {
          await query(
            'INSERT IGNORE INTO role_has_permissions (permission_id, role_id) VALUES (?, ?)',
            [p.id, id]
          );
        }
      }
    }

    return NextResponse.json({ status: true, message: 'Role updated successfully' });
  } catch (error) {
    return NextResponse.json({ status: false, message: error.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    await ensureRbacSetup();
    const auth = await authorizeRequest(req, { permissions: ['roles.delete'] });
    if (!auth.allowed) return auth.response;

    const { id } = await params;
    const role = await queryOne('SELECT * FROM roles WHERE id = ?', [id]);
    if (!role) {
      return NextResponse.json({ status: false, message: 'Role not found' }, { status: 404 });
    }

    if (role.is_system || ['super admin', 'admin'].includes(String(role.name).toLowerCase())) {
      return NextResponse.json(
        { status: false, message: `System-critical role "${role.name}" cannot be deleted.` },
        { status: 403 }
      );
    }

    const assignedRows = await query(
      `SELECT COUNT(DISTINCT mhr.model_id) AS cnt
       FROM model_has_roles mhr
       JOIN users u ON u.id = mhr.model_id
       WHERE mhr.role_id = ?`,
      [id]
    );
    const assignedCount = Number(assignedRows[0]?.cnt || 0);
    if (assignedCount > 0) {
      return NextResponse.json(
        {
          status: false,
          message: `Cannot delete "${role.name}" because it is assigned to ${assignedCount} user(s). Reassign those users first.`,
        },
        { status: 409 }
      );
    }

    await query('DELETE FROM role_has_permissions WHERE role_id = ?', [id]);
    await query('DELETE FROM model_has_roles WHERE role_id = ?', [id]);
    await query('DELETE FROM roles WHERE id = ?', [id]);

    return NextResponse.json({ status: true, message: 'Role deleted successfully' });
  } catch (error) {
    return NextResponse.json({ status: false, message: error.message }, { status: 500 });
  }
}
