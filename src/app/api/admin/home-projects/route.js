export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { createCrudHandlers } from '@/../backend/helpers/crud-route.js';
import {
  ensureHomeProjectsTable,
  sanitizeHomeProjectData,
} from '@/../backend/helpers/home-projects-table.js';

const handlers = createCrudHandlers({
  table: 'home_projects',
  orderBy: 'sort_order ASC, id DESC',
  jsonFields: [],
  fileFields: [{ name: 'image', dir: 'assets/images/home-projects' }],
  permissionModule: 'home_projects',
  beforeSave: sanitizeHomeProjectData,
});

export async function GET(req) {
  await ensureHomeProjectsTable();
  return handlers.GET(req);
}

export async function POST(req) {
  await ensureHomeProjectsTable();
  return handlers.POST(req);
}
