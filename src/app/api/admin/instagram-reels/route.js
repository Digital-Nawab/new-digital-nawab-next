export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { createCrudHandlers } from '@/../backend/helpers/crud-route.js';
import {
  ensureInstagramReelsTable,
  sanitizeInstagramReelData,
} from '@/../backend/helpers/instagram-reels-table.js';
import { parseInstagramReelUrl } from '@/lib/instagramReel';

const handlers = createCrudHandlers({
  table: 'instagram_reels',
  orderBy: 'id DESC',
  jsonFields: [],
  fileFields: [],
  permissionModule: 'instagram_reels',
  beforeSave: sanitizeInstagramReelData,
});

export async function GET(req) {
  await ensureInstagramReelsTable();
  return handlers.GET(req);
}

export async function POST(req) {
  await ensureInstagramReelsTable();

  const auth = await handlers.checkPermission(req, 'create');
  if (!auth.allowed) return auth.response;

  try {
    const body = await req.clone().json();
    const parsed = parseInstagramReelUrl(body?.reel_url);
    if (!parsed.isValid) {
      return NextResponse.json(
        { status: false, message: parsed.error },
        { status: 400 }
      );
    }
  } catch {
    return NextResponse.json(
      { status: false, message: 'Invalid request payload.' },
      { status: 400 }
    );
  }

  return handlers.POST(req);
}
