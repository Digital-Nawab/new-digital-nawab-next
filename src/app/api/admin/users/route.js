export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { query, insert } from '@/../backend/database/db.js';
import { ensureRbacSetup, resolveRoleRecords } from '@/../backend/helpers/rbac-setup.js';
import { authorizeRequest, hashPassword } from '@/../backend/middleware/auth.js';
import { isSuperAdminUser } from '@/lib/rbac';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET(req) {
  try {
    await ensureRbacSetup();
    const auth = await authorizeRequest(req, { permissions: ['users.view'] });
    if (!auth.allowed) return auth.response;

    const { searchParams } = new URL(req.url);
    const search = (searchParams.get('search') || '').trim().toLowerCase();
    const roleFilter = (searchParams.get('role') || '').trim().toLowerCase();
    const statusFilter = (searchParams.get('status') || '').trim().toLowerCase();
    const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
    const limit = Math.max(1, Math.min(100, parseInt(searchParams.get('limit') || '100', 10) || 100));

    const users = await query(
      'SELECT id, name, email, is_active, created_at, updated_at FROM users ORDER BY id ASC'
    );
    const roles = await query(
      `SELECT mhr.model_id as user_id, r.id as role_id, r.name as role_name, r.is_system
       FROM model_has_roles mhr
       JOIN roles r ON mhr.role_id = r.id`
    );

    let result = users.map((u) => {
      const uRoles = roles
        .filter((r) => r.user_id === u.id)
        .map((r) => r.role_name);
      return {
        ...u,
        is_active: u.is_active === 0 ? 0 : 1,
        roles: uRoles,
      };
    });

    if (search) {
      result = result.filter(
        (u) =>
          (u.name || '').toLowerCase().includes(search) ||
          (u.email || '').toLowerCase().includes(search)
      );
    }

    if (roleFilter && roleFilter !== 'all') {
      result = result.filter((u) =>
        u.roles.some((r) => r.toLowerCase() === roleFilter)
      );
    }

    if (statusFilter === 'active') {
      result = result.filter((u) => u.is_active === 1);
    } else if (statusFilter === 'inactive') {
      result = result.filter((u) => u.is_active === 0);
    }

    const total = result.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const safePage = Math.min(page, totalPages);
    const offset = (safePage - 1) * limit;
    const paginated = result.slice(offset, offset + limit);

    return NextResponse.json({
      status: true,
      data: paginated,
      pagination: {
        total,
        page: safePage,
        limit,
        totalPages,
      },
    });
  } catch (error) {
    return NextResponse.json({ status: false, message: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await ensureRbacSetup();
    const auth = await authorizeRequest(req, { permissions: ['users.create'] });
    if (!auth.allowed) return auth.response;

    const body = await req.json();
    const name = String(body?.name || '').trim();
    const email = String(body?.email || '').trim().toLowerCase();
    const password = String(body?.password || '');
    const isActive = body?.is_active === 0 || body?.is_active === false || body?.is_active === '0' ? 0 : 1;
    const roles = Array.isArray(body?.roles) ? body.roles : [];

    if (!name || !email || !password) {
      return NextResponse.json(
        { status: false, message: 'Name, email, and password are required' },
        { status: 400 }
      );
    }
    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { status: false, message: 'Please enter a valid email address' },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { status: false, message: 'Password must be at least 6 characters long' },
        { status: 400 }
      );
    }

    const existing = await query('SELECT id FROM users WHERE LOWER(email) = LOWER(?) LIMIT 1', [email]);
    if (existing.length > 0) {
      return NextResponse.json(
        { status: false, message: 'A user with this email already exists.' },
        { status: 409 }
      );
    }

    const resolvedRoles = await resolveRoleRecords(roles);
    const callerIsSuperAdmin = isSuperAdminUser(auth.user);
    if (
      !callerIsSuperAdmin &&
      resolvedRoles.some((r) => String(r.name).toLowerCase() === 'super admin')
    ) {
      return NextResponse.json(
        { status: false, message: 'Only Super Admin can assign the Super Admin role.' },
        { status: 403 }
      );
    }

    const hashedPassword = await hashPassword(password);
    const userId = await insert('users', {
      name,
      email,
      password: hashedPassword,
      is_active: isActive,
      created_at: new Date(),
      updated_at: new Date(),
    });

    for (const role of resolvedRoles) {
      await query(
        "INSERT IGNORE INTO model_has_roles (role_id, model_type, model_id) VALUES (?, 'App\\\\Models\\\\User', ?)",
        [role.id, userId]
      );
    }

    return NextResponse.json({ status: true, message: 'User created successfully', id: userId });
  } catch (error) {
    return NextResponse.json({ status: false, message: error.message }, { status: 500 });
  }
}
