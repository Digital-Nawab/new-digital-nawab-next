import { query } from '../database/db.js';

let ensurePromise = null;

/**
 * Ensures the `gallery` table exists in MySQL without requiring manual migration.
 */
export async function ensureGalleryTable() {
  if (!ensurePromise) {
    ensurePromise = query(`
      CREATE TABLE IF NOT EXISTS \`gallery\` (
        \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        \`title\` VARCHAR(255) NOT NULL,
        \`category\` VARCHAR(120) NOT NULL DEFAULT 'General',
        \`description\` TEXT NULL,
        \`image\` VARCHAR(500) NOT NULL,
        \`alt_text\` VARCHAR(255) NULL,
        \`sort_order\` INT NOT NULL DEFAULT 0,
        \`is_active\` TINYINT(1) NOT NULL DEFAULT 1,
        \`created_at\` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        INDEX \`idx_gallery_category\` (\`category\`),
        INDEX \`idx_gallery_active\` (\`is_active\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `).catch((err) => {
      ensurePromise = null;
      throw err;
    });
  }
  return ensurePromise;
}

export async function sanitizeGalleryData(data, isUpdate = false) {
  if (data.title !== undefined) data.title = String(data.title).trim();
  if (data.category !== undefined) data.category = String(data.category).trim() || 'General';
  if (data.description !== undefined) data.description = String(data.description).trim();
  if (data.alt_text !== undefined) data.alt_text = String(data.alt_text).trim();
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
    if (!data.title) throw new Error('Gallery image title is required');
    if (!data.image) throw new Error('Gallery image file is required');
    if (!data.category) data.category = 'General';
  }
  return data;
}
