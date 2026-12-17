import { query } from '../database/db.js';

let ensurePromise = null;

const SEED_HOME_PROJECTS = [
  {
    title: 'ParvatiAs E-Commerce',
    category: 'E-Commerce Platform',
    description:
      'Full-fledged silver jewelry online store featuring curated product discovery, smooth navigation, and secure online checkout.',
    image: 'assets/images/home-portfolio/parvatias-ecommerce.jpg',
    sort_order: 1,
    is_active: 1,
  },
  {
    title: 'Babu Group Of Institutions',
    category: 'Education & University Portal',
    description:
      'Comprehensive university web application featuring online admission workflows, student dashboard tracking, and academic records.',
    image: 'assets/images/home-portfolio/babu-institute-portal.jpg',
    sort_order: 2,
    is_active: 1,
  },
  {
    title: 'Dr Scrubs E-Commerce Platform',
    category: 'Healthcare & Retail Store',
    description:
      'International medical apparel e-commerce storefront designed for effortless catalog browsing and fast, secure payments.',
    image: 'assets/images/home-portfolio/drscrubs-store.jpg',
    sort_order: 3,
    is_active: 1,
  },
  {
    title: 'KNK Salon',
    category: 'Salon & Luxury Branding',
    description:
      'Bespoke bridal beauty and hair studio brand presence engineered for elegant service showcasing and local customer bookings.',
    image: 'assets/images/home-portfolio/knk-salon.jpg',
    sort_order: 4,
    is_active: 1,
  },
  {
    title: 'Fashion Salon Academy',
    category: 'Beauty Academy & Social Campaign',
    description:
      'Creative social branding and visual campaign suite designed to highlight certified makeup artistry courses and student enrolments.',
    image: 'assets/images/home-portfolio/fashion-salon-academy.jpg',
    sort_order: 5,
    is_active: 1,
  },
  {
    title: 'Posh & Polished',
    category: 'Grooming Studio & Digital Creatives',
    description:
      'Modern salon digital identity and high-engagement Instagram creative storytelling built for consistent local brand discovery.',
    image: 'assets/images/home-portfolio/posh-and-polished.jpg',
    sort_order: 6,
    is_active: 1,
  },
];

/**
 * Ensures `home_projects` exists in MySQL and seeds initial featured items once on creation.
 */
export async function ensureHomeProjectsTable() {
  if (!ensurePromise) {
    ensurePromise = (async () => {
      const existingTables = await query("SHOW TABLES LIKE 'home_projects'");
      const isNewTable = !Array.isArray(existingTables) || existingTables.length === 0;

      await query(`
        CREATE TABLE IF NOT EXISTS \`home_projects\` (
          \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
          \`title\` VARCHAR(255) NOT NULL,
          \`category\` VARCHAR(150) NOT NULL DEFAULT 'Web & Digital Solution',
          \`description\` TEXT NOT NULL,
          \`image\` VARCHAR(500) NOT NULL,
          \`sort_order\` INT NOT NULL DEFAULT 0,
          \`is_active\` TINYINT(1) NOT NULL DEFAULT 1,
          \`created_at\` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
          \`updated_at\` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
          PRIMARY KEY (\`id\`),
          INDEX \`idx_home_projects_active\` (\`is_active\`),
          INDEX \`idx_home_projects_sort\` (\`sort_order\`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
      `);

      if (isNewTable) {
        for (const item of SEED_HOME_PROJECTS) {
          await query(
            `INSERT INTO \`home_projects\` (\`title\`, \`category\`, \`description\`, \`image\`, \`sort_order\`, \`is_active\`)
             VALUES (?, ?, ?, ?, ?, ?)`,
            [item.title, item.category, item.description, item.image, item.sort_order, item.is_active]
          );
        }
      }
    })().catch((err) => {
      ensurePromise = null;
      throw err;
    });
  }
  return ensurePromise;
}

export async function sanitizeHomeProjectData(data, isUpdate = false) {
  if (data.title !== undefined) {
    data.title = String(data.title).trim();
    if (isUpdate && !data.title) {
      throw new Error('Project title is required');
    }
  }
  if (data.category !== undefined) {
    data.category = String(data.category).trim();
    if (isUpdate && !data.category) {
      throw new Error('Project category is required');
    }
  }
  if (data.description !== undefined) {
    data.description = String(data.description).trim();
    if (isUpdate && !data.description) {
      throw new Error('Project description is required');
    }
  }
  if (data.sort_order !== undefined) {
    const parsed = parseInt(data.sort_order, 10);
    data.sort_order = Number.isNaN(parsed) ? 0 : parsed;
  }
  if (data.is_active !== undefined) {
    data.is_active =
      data.is_active === '0' || data.is_active === 0 || data.is_active === false || data.is_active === 'false'
        ? 0
        : 1;
  }
  if (!isUpdate) {
    if (!data.title) throw new Error('Project title is required');
    if (!data.category) throw new Error('Project category is required');
    if (!data.description) throw new Error('Project description is required');
    if (!data.image) throw new Error('Project image file is required');
    if (data.sort_order === undefined) data.sort_order = 0;
    if (data.is_active === undefined) data.is_active = 1;
  }
  return data;
}
