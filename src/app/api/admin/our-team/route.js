export const dynamic = 'force-dynamic';
export const revalidate = 0;

import { createCrudHandlers } from '@/../backend/helpers/crud-route.js';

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

const handlers = createCrudHandlers({
  table: 'our_team',
  orderBy: 'id DESC',
  jsonFields: [],
  fileFields: [{"name":"img","dir":"assets/images/our_team"}],
  allowedRoles: ["admin"],
  beforeSave,
});

export const GET = handlers.GET;
export const POST = handlers.POST;
