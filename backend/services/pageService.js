import { query, queryOne } from '../database/db.js';
import { ensureCareerSchema, formatCareerRecord } from '../helpers/career-schema.js';

function parseJsonField(val, fallback = []) {
  if (!val) return fallback;
  if (typeof val === 'object') return val;
  try {
    return JSON.parse(val);
  } catch (e) {
    return fallback;
  }
}

export async function getBlogByUrl(url) {
  try {
    return await queryOne('SELECT * FROM blogs WHERE url = ? LIMIT 1', [url]);
  } catch (err) {
    console.error('getBlogByUrl error:', err);
    return null;
  }
}

export async function getRecentBlogs(limit = 10) {
  try {
    return await query('SELECT * FROM blogs ORDER BY created_at DESC LIMIT ?', [limit]);
  } catch (err) {
    console.error('getRecentBlogs error:', err);
    return [];
  }
}

export async function getAllCareers(filters = {}) {
  try {
    await ensureCareerSchema();
    let sql = `
      SELECT c.*,
        d.name AS department_name,
        p.name AS position_name,
        e.name AS experience_level_name
      FROM careers c
      LEFT JOIN career_departments d ON c.department_id = d.id AND d.deleted_at IS NULL
      LEFT JOIN career_positions p ON c.position_id = p.id AND p.deleted_at IS NULL
      LEFT JOIN career_experience_levels e ON c.experience_level_id = e.id AND e.deleted_at IS NULL
      WHERE c.status = 'published' AND c.deleted_at IS NULL
    `;
    const params = [];

    if (filters.department_id) {
      sql += ' AND c.department_id = ?';
      params.push(Number(filters.department_id));
    }
    if (filters.position_id) {
      sql += ' AND c.position_id = ?';
      params.push(Number(filters.position_id));
    }
    if (filters.experience_level_id) {
      sql += ' AND c.experience_level_id = ?';
      params.push(Number(filters.experience_level_id));
    }
    if (filters.location) {
      sql += ' AND LOWER(TRIM(c.city)) = LOWER(?)';
      params.push(String(filters.location).trim());
    }
    if (filters.work_mode) {
      sql += ' AND LOWER(c.work_mode) LIKE ?';
      params.push(`%${String(filters.work_mode).toLowerCase()}%`);
    }
    if (filters.job_type) {
      sql += ' AND LOWER(c.job_type) LIKE ?';
      params.push(`%${String(filters.job_type).toLowerCase()}%`);
    }
    if (filters.search) {
      const q = `%${String(filters.search).trim().toLowerCase()}%`;
      sql += ` AND (
        LOWER(c.title) LIKE ? OR
        LOWER(c.desig) LIKE ? OR
        LOWER(c.city) LIKE ? OR
        LOWER(COALESCE(d.name, '')) LIKE ? OR
        LOWER(COALESCE(p.name, '')) LIKE ? OR
        LOWER(COALESCE(e.name, '')) LIKE ? OR
        LOWER(COALESCE(c.required_skills, '')) LIKE ?
      )`;
      params.push(q, q, q, q, q, q, q);
    }

    sql += ' ORDER BY c.id DESC';
    const rows = await query(sql, params);
    return rows.map(formatCareerRecord);
  } catch (err) {
    console.error('getAllCareers error:', err);
    return [];
  }
}

export async function getCareerFilterOptions() {
  try {
    await ensureCareerSchema();
    const [departments, positions, experienceLevels, locationRows] = await Promise.all([
      query(
        `SELECT DISTINCT d.id, d.name
         FROM career_departments d
         INNER JOIN careers c ON c.department_id = d.id
         WHERE d.is_active = 1
           AND d.deleted_at IS NULL
           AND c.status = 'published'
           AND c.deleted_at IS NULL
         ORDER BY d.name ASC`
      ),
      query(
        `SELECT DISTINCT p.id, p.name, p.department_id
         FROM career_positions p
         INNER JOIN career_departments d ON p.department_id = d.id AND d.is_active = 1 AND d.deleted_at IS NULL
         INNER JOIN careers c ON c.position_id = p.id AND c.department_id = d.id
         WHERE p.is_active = 1
           AND p.deleted_at IS NULL
           AND c.status = 'published'
           AND c.deleted_at IS NULL
         ORDER BY p.name ASC`
      ),
      query(
        `SELECT DISTINCT e.id, e.name, e.department_id, e.sort_order, c.department_id AS job_department_id
         FROM career_experience_levels e
         INNER JOIN careers c ON c.experience_level_id = e.id
         WHERE e.is_active = 1
           AND e.deleted_at IS NULL
           AND c.status = 'published'
           AND c.deleted_at IS NULL
         ORDER BY e.sort_order ASC, e.id ASC`
      ),
      query(
        "SELECT DISTINCT TRIM(city) AS city FROM careers WHERE status = 'published' AND deleted_at IS NULL AND city IS NOT NULL AND TRIM(city) != '' ORDER BY city ASC"
      ),
    ]);

    return {
      departments,
      positions,
      experienceLevels,
      locations: locationRows.map((r) => r.city).filter(Boolean),
    };
  } catch (err) {
    console.error('getCareerFilterOptions error:', err);
    return { departments: [], positions: [], experienceLevels: [], locations: [] };
  }
}

export async function getCareerById(id, { includeUnpublished = false } = {}) {
  try {
    await ensureCareerSchema();
    let sql = `
      SELECT c.*,
        d.name AS department_name,
        p.name AS position_name,
        e.name AS experience_level_name
      FROM careers c
      LEFT JOIN career_departments d ON c.department_id = d.id AND d.deleted_at IS NULL
      LEFT JOIN career_positions p ON c.position_id = p.id AND p.deleted_at IS NULL
      LEFT JOIN career_experience_levels e ON c.experience_level_id = e.id AND e.deleted_at IS NULL
      WHERE c.id = ? AND c.deleted_at IS NULL
    `;
    if (!includeUnpublished) {
      sql += " AND c.status = 'published'";
    }
    sql += ' LIMIT 1';

    const job = await queryOne(sql, [id]);
    return formatCareerRecord(job);
  } catch (err) {
    console.error('getCareerById error:', err);
    return null;
  }
}

export async function getPageTags() {
  try {
    return await query('SELECT * FROM tags');
  } catch (err) {
    console.error('getPageTags error:', err);
    return [];
  }
}

export async function getActiveCities() {
  try {
    return await query('SELECT * FROM cities WHERE is_active = 1 OR is_active IS NULL ORDER BY name ASC');
  } catch (err) {
    console.error('getActiveCities error:', err);
    return [];
  }
}

export async function getCityCompleteData(slug) {
  try {
    const citySlug = slug?.toLowerCase() || 'agra';

    const cities = await query('SELECT * FROM cities');
    const city =
      cities.find(
        (c) =>
          c.slug?.toLowerCase() === citySlug ||
          c.name?.toLowerCase() === citySlug
      ) || cities[0] || null;

    if (!city) {
      return null;
    }

    const cityId = city.id;

    const [
      approaches,
      strategic,
      services,
      pricing,
      howWeWork,
      projects,
      whyChooseUs,
      faqs,
      testimonials,
    ] = await Promise.all([
      query('SELECT * FROM approaches WHERE city_id = ?', [cityId]),
      query('SELECT * FROM strategic_approaches WHERE city_id = ?', [cityId]),
      query('SELECT * FROM city_services WHERE city_id = ?', [cityId]),
      query('SELECT * FROM pricing_sections WHERE city_id = ?', [cityId]),
      query('SELECT * FROM how_we_works WHERE city_id = ?', [cityId]),
      query('SELECT * FROM city_projects WHERE city_id = ? ORDER BY sort_order ASC, id ASC', [cityId]),
      query('SELECT * FROM why_choose_us WHERE city_id = ?', [cityId]),
      query('SELECT * FROM city_faqs WHERE city_id = ?', [cityId]),
      query('SELECT * FROM city_testimonials WHERE city_id = ? ORDER BY sort_order ASC, id ASC', [cityId]),
    ]);

    const parsedCity = {
      ...city,
      market_areas: parseJsonField(city.market_areas, []),
    };

    return {
      city: parsedCity,
      allCities: cities.filter((c) => c.is_active || c.is_active === null),
      approaches: approaches.map((a) => ({ ...a, items: parseJsonField(a.items, []), city: parsedCity })),
      strategic: strategic.map((s) => ({ ...s, items: parseJsonField(s.items, []), city: parsedCity })),
      services: services.map((s) => ({ ...s, items: parseJsonField(s.items, []), city: parsedCity })),
      pricing: pricing.map((p) => ({ ...p, packages: parseJsonField(p.packages, []), city: parsedCity })),
      howWeWork: howWeWork.map((h) => ({ ...h, steps: parseJsonField(h.steps, []), city: parsedCity })),
      projects: projects.map((p) => ({ ...p, city: parsedCity })),
      whyChooseUs: whyChooseUs.map((w) => ({ ...w, reasons: parseJsonField(w.reasons, []), city: parsedCity })),
      faqs: faqs.map((f) => ({ ...f, faqs: parseJsonField(f.faqs, []), city: parsedCity })),
      testimonials: testimonials.map((t) => ({ ...t, city: parsedCity })),
    };
  } catch (err) {
    console.error('getCityCompleteData error:', err);
    return null;
  }
}
