import { query } from '../database/db.js';
import { parseInstagramReelUrl } from '../../src/lib/instagramReel.js';

let ensurePromise = null;

/**
 * Ensures the `instagram_reels` table exists in MySQL without requiring manual migration.
 */
export async function ensureInstagramReelsTable() {
  if (!ensurePromise) {
    ensurePromise = query(`
      CREATE TABLE IF NOT EXISTS \`instagram_reels\` (
        \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
        \`reel_url\` VARCHAR(500) NOT NULL,
        \`is_active\` TINYINT(1) NOT NULL DEFAULT 1,
        \`created_at\` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (\`id\`),
        INDEX \`idx_instagram_reels_active\` (\`is_active\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `).catch((err) => {
      ensurePromise = null;
      throw err;
    });
  }
  return ensurePromise;
}

export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
    this.statusCode = 400;
  }
}

export async function sanitizeInstagramReelData(rawData, isUpdate = false) {
  const sanitized = {};

  if (rawData.created_at !== undefined) {
    sanitized.created_at = rawData.created_at;
  }
  if (rawData.updated_at !== undefined) {
    sanitized.updated_at = rawData.updated_at;
  }

  if (rawData.reel_url !== undefined) {
    const parsed = parseInstagramReelUrl(rawData.reel_url);
    if (!parsed.isValid) {
      throw new ValidationError(parsed.error);
    }
    sanitized.reel_url = parsed.canonicalUrl;
  } else if (!isUpdate) {
    throw new ValidationError('Instagram Reel URL is required.');
  }

  if (rawData.is_active !== undefined) {
    sanitized.is_active =
      rawData.is_active === '0' ||
      rawData.is_active === 0 ||
      rawData.is_active === false ||
      rawData.is_active === 'false'
        ? 0
        : 1;
  } else if (!isUpdate) {
    sanitized.is_active = 1;
  }

  return sanitized;
}
