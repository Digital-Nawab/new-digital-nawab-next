export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { createCrudItemHandlers } from '@/../backend/helpers/crud-route.js';

const beforeSave = async (data, isUpdate) => {
  if (!isUpdate && data.joining_date === undefined) {
    data.joining_date = null;
  } else if (
    data.joining_date === '' ||
    data.joining_date === 'null' ||
    data.joining_date === 'undefined'
  ) {
    data.joining_date = null;
  }
  return data;
};

const handlers = createCrudItemHandlers({
  table: 'our_team',
  jsonFields: [],
  fileFields: [{"name":"img","dir":"assets/images/our_team"}],
  allowedRoles: ["admin"],
  beforeSave,
});

export const GET = handlers.GET;
export const PUT = handlers.PUT;
export const POST = handlers.POST;
export const DELETE = handlers.DELETE;
