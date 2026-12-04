export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { createCrudHandlers } from '@/../backend/helpers/crud-route.js';
import { ensureGalleryTable, sanitizeGalleryData } from '@/../backend/helpers/gallery-table.js';

const handlers = createCrudHandlers({
  table: 'gallery',
  orderBy: 'sort_order ASC, id DESC',
  jsonFields: [],
  fileFields: [{ name: 'image', dir: 'assets/images/gallery' }],
  allowedRoles: ['admin', 'design_manager'],
  beforeSave: sanitizeGalleryData,
});

export async function GET(req) {
  await ensureGalleryTable();
  return handlers.GET(req);
}

export async function POST(req) {
  await ensureGalleryTable();
  return handlers.POST(req);
}
