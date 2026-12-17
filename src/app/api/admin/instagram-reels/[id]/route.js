export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { NextResponse } from 'next/server';
import { createCrudItemHandlers } from '@/../backend/helpers/crud-route.js';
import {
  ensureInstagramReelsTable,
  sanitizeInstagramReelData,
} from '@/../backend/helpers/instagram-reels-table.js';
import { authorizeRequest } from '@/../backend/middleware/auth.js';
import { parseInstagramReelUrl } from '@/lib/instagramReel';

const handlers = createCrudItemHandlers({
  table: 'instagram_reels',
  jsonFields: [],
  fileFields: [],
  permissionModule: 'instagram_reels',
  beforeSave: sanitizeInstagramReelData,
});

async function validateUpdatePayload(req) {
  const auth = await authorizeRequest(req, { permissions: ['instagram_reels.edit'] });
  if (!auth.allowed) return auth.response;

  try {
    const body = await req.clone().json();
    if (body?.reel_url !== undefined) {
      const parsed = parseInstagramReelUrl(body.reel_url);
      if (!parsed.isValid) {
        return NextResponse.json(
          { status: false, message: parsed.error },
          { status: 400 }
        );
      }
    }
  } catch {
    return NextResponse.json(
      { status: false, message: 'Invalid request payload.' },
      { status: 400 }
    );
  }
  return null;
}

export async function GET(req, ctx) {
  await ensureInstagramReelsTable();
  return handlers.GET(req, ctx);
}

export async function PUT(req, ctx) {
  await ensureInstagramReelsTable();
  const validationErr = await validateUpdatePayload(req);
  if (validationErr) return validationErr;
  return handlers.PUT(req, ctx);
}

export async function POST(req, ctx) {
  await ensureInstagramReelsTable();
  const validationErr = await validateUpdatePayload(req);
  if (validationErr) return validationErr;
  return handlers.POST(req, ctx);
}

export async function DELETE(req, ctx) {
  await ensureInstagramReelsTable();
  return handlers.DELETE(req, ctx);
}
