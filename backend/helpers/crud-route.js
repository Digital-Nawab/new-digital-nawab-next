import { NextResponse } from 'next/server';
import { query, queryOne, insert, update, deleteById } from '../database/db.js';
import { authorizeRequest } from '../middleware/auth.js';
import { saveUploadFile, deleteUploadedFile } from './upload.js';

const NO_CACHE_HEADERS = {
  'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
  'Pragma': 'no-cache',
  'Expires': '0',
};

function jsonResponse(data, init = {}) {
  const headers = { ...NO_CACHE_HEADERS, ...(init.headers || {}) };
  return NextResponse.json(data, { ...init, headers });
}

const TABLE_PERMISSION_MAP = {
  blogs: 'blogs',
  gallery: 'gallery',
  instagram_reels: 'instagram_reels',
  services: 'services',
  subservices: 'services',
  careers: 'career',
  packages: 'packages',
  package_features: 'packages',
  projects: 'projects',
  our_team: 'team',
  tags: 'tags',
  contact_details: 'contact_details',
  home_heros: 'hero_section',
  home_abouts: 'home_about',
  technology: 'technologies',
  faqs: 'faqs',
  vision_mission: 'vision_mission',
  creatives: 'creatives',
  graphic_logo: 'graphics_logo',
  home_projects: 'home_projects',
  seo_digital: 'seo_digital',
  seo_forms: 'seo_forms',
  seo_highlights: 'seo_highlights',
  seo_optimizations: 'seo_optimization',
  seo_processes: 'seo_processes',
  seo_services: 'seo_services',
  seo_strategies: 'seo_strategy',
  dev_commerces: 'dev_commerce',
  dev_cornerstones: 'dev_cornerstone',
  dev_innovations: 'dev_innovation',
  dev_maintains: 'dev_maintain',
  dev_steps: 'dev_step',
  google_compaigns: 'google_campaigns',
  google_media: 'google_media',
  google_ppc: 'google_ppc',
  sm_benefits: 'smm_benefit',
  sm_facebook: 'smm_facebook',
  sm_youtube: 'smm_youtube',
  social_our_service: 'social_service',
  cities: 'cities',
  approaches: 'approaches',
  strategic_approaches: 'strategic_approaches',
  city_services: 'city_services',
  pricing_sections: 'pricing_sections',
  how_we_works: 'how_we_works',
  city_projects: 'city_projects',
  why_choose_us: 'why_choose_us',
  city_faqs: 'city_faqs',
  city_testimonials: 'city_testimonials',
};

function resolveRequiredPermissions(permissionModule, table, action) {
  const mod = permissionModule || TABLE_PERMISSION_MAP[table];
  if (!mod) return [];
  const modules = Array.isArray(mod) ? mod : [mod];
  return modules.map((m) => `${m}.${action}`);
}

/**
 * Creates standardized Next.js route handlers for CRUD on a table.
 */
export function createCrudHandlers(options) {
  const {
    table,
    primaryKey = 'id',
    orderBy = 'id DESC',
    jsonFields = [],
    fileFields = [], // [{ name: 'image', dir: 'assets/images/...' }]
    allowedRoles = [],
    permissionModule = null,
    transformItem = (item) => item,
    beforeSave = async (data, isUpdate) => data,
    afterDelete = async (item) => {},
  } = options;

  async function checkPermission(req, action = 'view') {
    const permissions = resolveRequiredPermissions(permissionModule, table, action);
    return await authorizeRequest(req, {
      permissions,
      roles: permissions.length === 0 ? allowedRoles : [],
    });
  }

  function parseItem(item) {
    if (!item) return null;
    const cloned = { ...item };
    for (const f of jsonFields) {
      if (cloned[f]) {
        try {
          cloned[f] = typeof cloned[f] === 'string' ? JSON.parse(cloned[f]) : cloned[f];
        } catch (e) {
          cloned[f] = [];
        }
      } else {
        cloned[f] = [];
      }
    }
    return transformItem(cloned);
  }

  // GET collection
  const GET = async (req) => {
    try {
      const auth = await checkPermission(req, 'view');
      if (!auth.allowed) return auth.response;

      const items = await query(`SELECT * FROM \`${table}\` ORDER BY ${orderBy}`);
      return jsonResponse({
        status: true,
        data: items.map(parseItem),
      });
    } catch (error) {
      console.error(`GET ${table} error:`, error);
      return jsonResponse({ status: false, message: error.message }, { status: 500 });
    }
  };

  // POST create
  const POST = async (req) => {
    try {
      const auth = await checkPermission(req, 'create');
      if (!auth.allowed) return auth.response;

      let data = {};
      const contentType = req.headers.get('content-type') || '';

      if (contentType.includes('multipart/form-data')) {
        const formData = await req.formData();
        for (const [key, val] of formData.entries()) {
          const fileConfig = fileFields.find((f) => f.name === key);
          if (fileConfig && val && typeof val !== 'string' && val.size > 0) {
            data[key] = await saveUploadFile(val, fileConfig.dir || 'assets/images/uploads');
          } else if (!fileConfig) {
            data[key] = val;
          }
        }
      } else {
        data = await req.json();
      }

      for (const f of jsonFields) {
        if (data[f] !== undefined) {
          data[f] = typeof data[f] === 'string' ? data[f] : JSON.stringify(data[f]);
        }
      }

      data.created_at = new Date();
      data.updated_at = new Date();

      data = await beforeSave(data, false);

      const newId = await insert(table, data);
      const createdItem = await queryOne(`SELECT * FROM \`${table}\` WHERE \`${primaryKey}\` = ?`, [newId]);

      return jsonResponse({
        status: true,
        message: `${table} created successfully`,
        data: parseItem(createdItem),
      });
    } catch (error) {
      console.error(`POST ${table} error:`, error);
      return jsonResponse({ status: false, message: error.message }, { status: 500 });
    }
  };

  return {
    GET,
    POST,
    parseItem,
    checkPermission: (req, action = 'view') => checkPermission(req, action),
  };
}

/**
 * Creates standardized Next.js route handlers for single item CRUD (GET, PUT, DELETE).
 */
export function createCrudItemHandlers(options) {
  const {
    table,
    primaryKey = 'id',
    jsonFields = [],
    fileFields = [],
    allowedRoles = [],
    permissionModule = null,
    transformItem = (item) => item,
    beforeSave = async (data, isUpdate) => data,
    afterDelete = async (item) => {},
  } = options;

  async function checkPermission(req, action = 'view') {
    const permissions = resolveRequiredPermissions(permissionModule, table, action);
    return await authorizeRequest(req, {
      permissions,
      roles: permissions.length === 0 ? allowedRoles : [],
    });
  }

  function parseItem(item) {
    if (!item) return null;
    const cloned = { ...item };
    for (const f of jsonFields) {
      if (cloned[f]) {
        try {
          cloned[f] = typeof cloned[f] === 'string' ? JSON.parse(cloned[f]) : cloned[f];
        } catch (e) {
          cloned[f] = [];
        }
      } else {
        cloned[f] = [];
      }
    }
    return transformItem(cloned);
  }

  // GET single
  const GET = async (req, { params }) => {
    try {
      const auth = await checkPermission(req, 'view');
      if (!auth.allowed) return auth.response;

      const p = await params;
      const id = p[primaryKey] || p.id;

      const item = await queryOne(`SELECT * FROM \`${table}\` WHERE \`${primaryKey}\` = ?`, [id]);
      if (!item) {
        return jsonResponse({ status: false, message: 'Not found' }, { status: 404 });
      }

      return jsonResponse({ status: true, data: parseItem(item) });
    } catch (error) {
      console.error(`GET single ${table} error:`, error);
      return jsonResponse({ status: false, message: error.message }, { status: 500 });
    }
  };

  // PUT / POST update
  const PUT = async (req, { params }) => {
    try {
      const auth = await checkPermission(req, 'edit');
      if (!auth.allowed) return auth.response;

      const p = await params;
      const id = p[primaryKey] || p.id;

      const existing = await queryOne(`SELECT * FROM \`${table}\` WHERE \`${primaryKey}\` = ?`, [id]);
      if (!existing) {
        return jsonResponse({ status: false, message: 'Not found' }, { status: 404 });
      }

      let data = {};
      const contentType = req.headers.get('content-type') || '';

      if (contentType.includes('multipart/form-data')) {
        const formData = await req.formData();
        for (const [key, val] of formData.entries()) {
          const fileConfig = fileFields.find((f) => f.name === key);
          if (fileConfig && val && typeof val !== 'string' && val.size > 0) {
            data[key] = await saveUploadFile(val, fileConfig.dir || 'assets/images/uploads');
            if (existing[key]) {
              await deleteUploadedFile(existing[key]);
            }
          } else if (!fileConfig) {
            data[key] = val;
          }
        }
      } else {
        data = await req.json();
      }

      for (const f of jsonFields) {
        if (data[f] !== undefined) {
          data[f] = typeof data[f] === 'string' ? data[f] : JSON.stringify(data[f]);
        }
      }

      data.updated_at = new Date();
      delete data[primaryKey];

      data = await beforeSave(data, true);

      await update(table, data, `\`${primaryKey}\` = ?`, [id]);
      const updatedItem = await queryOne(`SELECT * FROM \`${table}\` WHERE \`${primaryKey}\` = ?`, [id]);

      return jsonResponse({
        status: true,
        message: `${table} updated successfully`,
        data: parseItem(updatedItem),
      });
    } catch (error) {
      console.error(`PUT ${table} error:`, error);
      return jsonResponse({ status: false, message: error.message }, { status: 500 });
    }
  };

  // DELETE
  const DELETE = async (req, { params }) => {
    try {
      const auth = await checkPermission(req, 'delete');
      if (!auth.allowed) return auth.response;

      const p = await params;
      const id = p[primaryKey] || p.id;

      const existing = await queryOne(`SELECT * FROM \`${table}\` WHERE \`${primaryKey}\` = ?`, [id]);
      if (!existing) {
        return jsonResponse({ status: false, message: 'Not found' }, { status: 404 });
      }

      for (const fileConfig of fileFields) {
        if (existing[fileConfig.name]) {
          await deleteUploadedFile(existing[fileConfig.name]);
        }
      }

      await deleteById(table, id, primaryKey);
      await afterDelete(existing);

      return jsonResponse({
        status: true,
        message: `${table} deleted successfully`,
      });
    } catch (error) {
      console.error(`DELETE ${table} error:`, error);
      return jsonResponse({ status: false, message: error.message }, { status: 500 });
    }
  };

  return { GET, PUT, POST: PUT, DELETE };
}
