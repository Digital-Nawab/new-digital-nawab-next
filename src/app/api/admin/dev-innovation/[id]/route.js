export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { createCrudItemHandlers } from '@/../backend/helpers/crud-route.js';

const handlers = createCrudItemHandlers({
  table: 'dev_innovations',
  jsonFields: ["features"],
  fileFields: [],
  allowedRoles: ["admin","dev_manager"],
});

export const GET = handlers.GET;
export const PUT = handlers.PUT;
export const POST = handlers.POST;
export const DELETE = handlers.DELETE;
