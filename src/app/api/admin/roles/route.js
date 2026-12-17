export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { query, insert } from '@/../backend/database/db.js';
import { ensureRbacSetup } from '@/../backend/helpers/rbac-setup.js';
import { authorizeRequest } from '@/../backend/middleware/auth.js';
import { isSuperAdminUser } from '@/lib/rbac';

const RESTRICTED_PREFIXES = ['roles.', 'permissions.'];

export async function GET(req) {
  try {
    await ensureRbacSetup();
    const auth = await authorizeRequest(req, {
      permissions: ['roles.view', 'users.create', 'users.edit', 'permissions.view'],
    });
    if (!auth.allowed) return auth.response;

    const roles = await query('SELECT * FROM roles ORDER BY is_system DESC, id ASC');
    const rolePermissions = await query(
      `SELECT rhp.role_id, p.id as perm_id, p.name as perm_name
       FROM role_has_permissions rhp
       JOIN permissions p ON rhp.permission_id = p.id`
    );
    const userCounts = await query(
      `SELECT mhr.role_id, COUNT(DISTINCT mhr.model_id) as users_count
       FROM model_has_roles mhr
       JOIN users u ON u.id = mhr.model_id
       GROUP BY mhr.role_id`
    );

    const countMap = new Map(userCounts.map((c) => [c.role_id, Number(c.users_count || 0)]));

    const result = roles.map((r) => {
      const perms = rolePermissions
        .filter((rp) => rp.role_id === r.id)
        .map((rp) => rp.perm_name);
      return {
        ...r,
        is_active: r.is_active === 0 ? 0 : 1,
        is_system: Boolean(r.is_system),
        users_count: countMap.get(r.id) || 0,
        permissions: perms,
      };
    });

    return NextResponse.json({ status: true, data: result });
  } catch (error) {
    return NextResponse.json({ status: false, message: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await ensureRbacSetup();
    const auth = await authorizeRequest(req, { permissions: ['roles.create'] });
    if (!auth.allowed) return auth.response;

    const body = await req.json();
    const name = String(body?.name || '').trim();
    const description = body?.description ? String(body.description).trim() : null;
    const isActive = body?.is_active === 0 || body?.is_active === false || body?.is_active === '0' ? 0 : 1;
    const permissions = Array.isArray(body?.permissions) ? body.permissions : [];

    if (!name) {
      return NextResponse.json({ status: false, message: 'Role name is required' }, { status: 400 });
    }
    if (name.toLowerCase() === 'super admin') {
      return NextResponse.json(
        { status: false, message: 'Super Admin is a reserved system role.' },
        { status: 403 }
      );
    }

    const existing = await query('SELECT id FROM roles WHERE LOWER(name) = LOWER(?) LIMIT 1', [name]);
    if (existing.length > 0) {
      return NextResponse.json(
        { status: false, message: `Role "${name}" already exists.` },
        { status: 409 }
      );
    }

    const callerIsSuperAdmin = isSuperAdminUser(auth.user);
    if (!callerIsSuperAdmin) {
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

    const roleId = await insert('roles', {
      name,
      guard_name: 'web',
      description,
      is_active: isActive,
      is_system: 0,
      created_at: new Date(),
      updated_at: new Date(),
    });

    for (const permName of new Set(permissions)) {
      const [perm] = await query('SELECT id FROM permissions WHERE name = ? LIMIT 1', [permName]);
      if (perm) {
        await query(
          'INSERT IGNORE INTO role_has_permissions (permission_id, role_id) VALUES (?, ?)',
          [perm.id, roleId]
        );
      }
    }

    return NextResponse.json({ status: true, message: 'Role created successfully', id: roleId });
  } catch (error) {
    return NextResponse.json({ status: false, message: error.message }, { status: 500 });
  }
}
