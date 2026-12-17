export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { query } from '@/../backend/database/db.js';
import { ensureHomeProjectsTable } from '@/../backend/helpers/home-projects-table.js';

const NO_CACHE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  'Pragma': 'no-cache',
  'Expires': '0',
};

export async function GET() {
  try {
    await ensureHomeProjectsTable();
    const items = await query(
      `SELECT id, title, category, description, image, sort_order, is_active, created_at
       FROM \`home_projects\`
       WHERE is_active = 1
       ORDER BY sort_order ASC, id DESC
       LIMIT 6`
    );

    return NextResponse.json(
      {
        status: true,
        data: items,
      },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('gethomeprojects error:', error);
    return NextResponse.json(
      { status: false, data: [], message: error.message },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
