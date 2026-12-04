export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { createCrudItemHandlers } from '@/../backend/helpers/crud-route.js';
import { ensureGalleryTable, sanitizeGalleryData } from '@/../backend/helpers/gallery-table.js';

const handlers = createCrudItemHandlers({
  table: 'gallery',
  jsonFields: [],
  fileFields: [{ name: 'image', dir: 'assets/images/gallery' }],
  allowedRoles: ['admin', 'design_manager'],
  beforeSave: sanitizeGalleryData,
});

export async function GET(req, ctx) {
  await ensureGalleryTable();
  return handlers.GET(req, ctx);
}

export async function PUT(req, ctx) {
  await ensureGalleryTable();
  return handlers.PUT(req, ctx);
}

export async function POST(req, ctx) {
  await ensureGalleryTable();
  return handlers.POST(req, ctx);
}

export async function DELETE(req, ctx) {
  await ensureGalleryTable();
  return handlers.DELETE(req, ctx);
}
