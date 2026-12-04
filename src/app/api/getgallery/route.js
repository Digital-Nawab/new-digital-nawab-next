export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { query } from '@/../backend/database/db.js';
import { ensureGalleryTable } from '@/../backend/helpers/gallery-table.js';

const NO_CACHE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  'Pragma': 'no-cache',
  'Expires': '0',
};

export async function GET() {
  try {
    await ensureGalleryTable();
    const items = await query(
      'SELECT id, title, category, description, image, alt_text, sort_order, is_active, created_at FROM `gallery` WHERE is_active = 1 ORDER BY sort_order ASC, id DESC'
    );

    const categories = Array.from(
      new Set(
        items
          .map((item) => (item.category || '').trim())
          .filter(Boolean)
      )
    );

    return NextResponse.json(
      {
        status: true,
        data: items,
        categories,
      },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error) {
    console.error('getgallery error:', error);
    return NextResponse.json(
      { status: false, data: [], categories: [], message: error.message },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
