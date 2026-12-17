export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { createCrudItemHandlers } from '@/../backend/helpers/crud-route.js';
import {
  ensureHomeProjectsTable,
  sanitizeHomeProjectData,
} from '@/../backend/helpers/home-projects-table.js';

const handlers = createCrudItemHandlers({
  table: 'home_projects',
  jsonFields: [],
  fileFields: [{ name: 'image', dir: 'assets/images/home-projects' }],
  permissionModule: 'home_projects',
  beforeSave: sanitizeHomeProjectData,
});

export async function GET(req, ctx) {
  await ensureHomeProjectsTable();
  return handlers.GET(req, ctx);
}

export async function PUT(req, ctx) {
  await ensureHomeProjectsTable();
  return handlers.PUT(req, ctx);
}

export async function POST(req, ctx) {
  await ensureHomeProjectsTable();
  return handlers.POST(req, ctx);
}

export async function DELETE(req, ctx) {
  await ensureHomeProjectsTable();
  return handlers.DELETE(req, ctx);
}
