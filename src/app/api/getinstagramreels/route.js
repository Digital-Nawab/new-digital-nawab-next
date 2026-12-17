export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { query } from '@/../backend/database/db.js';
import { ensureInstagramReelsTable } from '@/../backend/helpers/instagram-reels-table.js';

const NO_CACHE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  'Pragma': 'no-cache',
  'Expires': '0',
};

export async function GET() {
  try {
    await ensureInstagramReelsTable();
    const reels = await query(
      'SELECT id, reel_url, is_active, created_at FROM `instagram_reels` WHERE is_active = 1 ORDER BY id DESC'
    );

    return NextResponse.json(
      {
        status: true,
        data: reels,
      },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('getinstagramreels error:', error);
    return NextResponse.json(
      { status: false, data: [], message: error.message },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
