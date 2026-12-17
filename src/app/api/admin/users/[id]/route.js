export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { query, queryOne } from '@/../backend/database/db.js';
import { ensureRbacSetup, resolveRoleRecords } from '@/../backend/helpers/rbac-setup.js';
import { authorizeRequest, hashPassword } from '@/../backend/middleware/auth.js';
import { isSuperAdminUser } from '@/lib/rbac';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function getUserRolesAndPerms(userId) {
  const roles = await query(
    `SELECT r.id, r.name, r.is_system
     FROM model_has_roles mhr
     JOIN roles r ON mhr.role_id = r.id
     WHERE mhr.model_id = ?`,
    [userId]
  );

  const rolePermissions = await query(
    `SELECT DISTINCT p.name
     FROM permissions p
     JOIN role_has_permissions rhp ON p.id = rhp.permission_id
     JOIN model_has_roles mhr ON rhp.role_id = mhr.role_id
     JOIN roles r ON r.id = mhr.role_id
     WHERE mhr.model_id = ? AND r.is_active = 1`,
    [userId]
  );

  return {
    roles: roles.map((r) => r.name),
    permissions: rolePermissions.map((p) => p.name),
  };
}

export async function GET(req, { params }) {
  try {
    await ensureRbacSetup();
    const auth = await authorizeRequest(req, { permissions: ['users.view'] });
    if (!auth.allowed) return auth.response;

    const { id } = await params;
    const targetUser = await queryOne(
      'SELECT id, name, email, is_active, created_at, updated_at FROM users WHERE id = ?',
      [id]
    );
    if (!targetUser) {
      return NextResponse.json({ status: false, message: 'User not found' }, { status: 404 });
    }

    const { roles, permissions } = await getUserRolesAndPerms(targetUser.id);

    return NextResponse.json({
      status: true,
      data: {
        ...targetUser,
        is_active: targetUser.is_active === 0 ? 0 : 1,
        roles,
        permissions,
      },
    });
  } catch (error) {
    return NextResponse.json({ status: false, message: error.message }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    await ensureRbacSetup();
    const auth = await authorizeRequest(req, { permissions: ['users.edit'] });
    if (!auth.allowed) return auth.response;

    const { id } = await params;
    const targetUser = await queryOne('SELECT * FROM users WHERE id = ?', [id]);
    if (!targetUser) {
      return NextResponse.json({ status: false, message: 'User not found' }, { status: 404 });
    }

    const { roles: currentTargetRoles } = await getUserRolesAndPerms(targetUser.id);
    const targetIsSuperAdmin = currentTargetRoles.some(
      (r) => String(r).toLowerCase() === 'super admin'
    );
    const callerIsSuperAdmin = isSuperAdminUser(auth.user);

    if (targetIsSuperAdmin && !callerIsSuperAdmin) {
      return NextResponse.json(
        { status: false, message: 'Only Super Admin can modify a Super Admin account.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const name = body?.name !== undefined ? String(body.name).trim() : targetUser.name;
    const email =
      body?.email !== undefined
        ? String(body.email).trim().toLowerCase()
        : targetUser.email;
    const password = body?.password !== undefined ? String(body.password) : '';
    const isActive =
      body?.is_active !== undefined
        ? body.is_active === 0 || body.is_active === false || body.is_active === '0'
          ? 0
          : 1
        : targetUser.is_active;
    const roles = Array.isArray(body?.roles) ? body.roles : null;

    if (!name || !email) {
      return NextResponse.json(
        { status: false, message: 'Name and email are required.' },
        { status: 400 }
      );
    }
    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { status: false, message: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }
    if (password && password.trim().length > 0 && password.trim().length < 6) {
      return NextResponse.json(
        { status: false, message: 'Password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    if (String(id) === String(auth.user.id) && isActive === 0) {
      return NextResponse.json(
        { status: false, message: 'You cannot deactivate your own account.' },
        { status: 400 }
      );
    }

    const duplicate = await query(
      'SELECT id FROM users WHERE LOWER(email) = LOWER(?) AND id != ? LIMIT 1',
      [email, id]
    );
    if (duplicate.length > 0) {
      return NextResponse.json(
        { status: false, message: 'Another user with this email already exists.' },
        { status: 409 }
      );
    }

    const resolvedRoles = roles !== null ? await resolveRoleRecords(roles) : null;

    if (roles !== null && String(id) === String(auth.user.id) && !callerIsSuperAdmin) {
      return NextResponse.json(
        { status: false, message: 'You cannot modify your own role assignments.' },
        { status: 403 }
      );
    }

    if (resolvedRoles && !callerIsSuperAdmin) {
      const assignsSuper = resolvedRoles.some(
        (r) => String(r.name).toLowerCase() === 'super admin'
      );
      if (assignsSuper) {
        return NextResponse.json(
          { status: false, message: 'Only Super Admin can assign the Super Admin role.' },
          { status: 403 }
        );
      }
    }

    // Protect the last active Super Admin from losing Super Admin role or being deactivated
    if (targetIsSuperAdmin) {
      const willLoseSuper =
        resolvedRoles !== null &&
        !resolvedRoles.some((r) => String(r.name).toLowerCase() === 'super admin');
      if (willLoseSuper || isActive === 0) {
        const [{ cnt }] = await query(
          `SELECT COUNT(DISTINCT u.id) AS cnt
           FROM users u
           JOIN model_has_roles mhr ON u.id = mhr.model_id
           JOIN roles r ON r.id = mhr.role_id
           WHERE LOWER(r.name) = 'super admin' AND u.is_active = 1 AND u.id != ?`,
          [id]
        );
        if (Number(cnt || 0) === 0) {
          return NextResponse.json(
            { status: false, message: 'At least one active Super Admin account is required.' },
            { status: 400 }
          );
        }
      }
    }

    let updateSql = 'UPDATE users SET name = ?, email = ?, is_active = ?, updated_at = NOW()';
    const sqlParams = [name, email, isActive];

    if (password && password.trim()) {
      const hashed = await hashPassword(password.trim());
      updateSql += ', password = ?';
      sqlParams.push(hashed);
    }
    updateSql += ' WHERE id = ?';
    sqlParams.push(id);

    await query(updateSql, sqlParams);

    if (resolvedRoles !== null) {
      await query('DELETE FROM model_has_roles WHERE model_id = ?', [id]);
      for (const r of resolvedRoles) {
        await query(
          "INSERT IGNORE INTO model_has_roles (role_id, model_type, model_id) VALUES (?, 'App\\\\Models\\\\User', ?)",
          [r.id, id]
        );
      }
    }

    return NextResponse.json({ status: true, message: 'User updated successfully' });
  } catch (error) {
    return NextResponse.json({ status: false, message: error.message }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    await ensureRbacSetup();
    const auth = await authorizeRequest(req, { permissions: ['users.delete'] });
    if (!auth.allowed) return auth.response;

    const { id } = await params;
    if (String(id) === String(auth.user.id)) {
      return NextResponse.json(
        { status: false, message: 'Cannot delete your own account.' },
        { status: 400 }
      );
    }

    const targetUser = await queryOne('SELECT id, email FROM users WHERE id = ?', [id]);
    if (!targetUser) {
      return NextResponse.json({ status: false, message: 'User not found' }, { status: 404 });
    }

    const { roles: currentTargetRoles } = await getUserRolesAndPerms(targetUser.id);
    const targetIsSuperAdmin = currentTargetRoles.some(
      (r) => String(r).toLowerCase() === 'super admin'
    );

    if (targetIsSuperAdmin && !isSuperAdminUser(auth.user)) {
      return NextResponse.json(
        { status: false, message: 'Only Super Admin can delete a Super Admin account.' },
        { status: 403 }
      );
    }

    if (targetIsSuperAdmin || String(targetUser.email).toLowerCase() === 'admin@digitalnawab.com') {
      const [{ cnt }] = await query(
        `SELECT COUNT(DISTINCT u.id) AS cnt
         FROM users u
         JOIN model_has_roles mhr ON u.id = mhr.model_id
         JOIN roles r ON r.id = mhr.role_id
         WHERE LOWER(r.name) = 'super admin' AND u.is_active = 1 AND u.id != ?`,
        [id]
      );
      if (Number(cnt || 0) === 0 || String(targetUser.email).toLowerCase() === 'admin@digitalnawab.com') {
        return NextResponse.json(
          { status: false, message: 'Primary Super Admin account cannot be deleted.' },
          { status: 403 }
        );
      }
    }

    await query('DELETE FROM model_has_roles WHERE model_id = ?', [id]);
    await query('DELETE FROM model_has_permissions WHERE model_id = ?', [id]);
    await query('DELETE FROM users WHERE id = ?', [id]);

    return NextResponse.json({ status: true, message: 'User deleted successfully' });
  } catch (error) {
    return NextResponse.json({ status: false, message: error.message }, { status: 500 });
  }
}
