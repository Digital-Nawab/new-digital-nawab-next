import { query, getPool } from '../database/db.js';
import { getAllDefaultPermissions } from '../../src/lib/rbac.js';

let rbacInitPromise = null;

async function columnExists(table, column) {
  const rows = await query(
    `SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ? LIMIT 1`,
    [table, column]
  );
  return Array.isArray(rows) && rows.length > 0;
}

async function indexExists(table, indexName) {
  const rows = await query(
    `SELECT 1 FROM INFORMATION_SCHEMA.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND INDEX_NAME = ? LIMIT 1`,
    [table, indexName]
  );
  return Array.isArray(rows) && rows.length > 0;
}

async function hasPrimaryKey(table) {
  const rows = await query(
    `SELECT 1 FROM INFORMATION_SCHEMA.STATISTICS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND INDEX_NAME = 'PRIMARY' LIMIT 1`,
    [table]
  );
  return Array.isArray(rows) && rows.length > 0;
}

/**
 * Maps coarse/legacy permission keys to the exact per-menu `module.action` keys.
 */
const COARSE_PERMISSION_EXPANSION = {
  'leads.view': ['enquiries.view', 'career_applications.view'],
  'leads.create': ['enquiries.create'],
  'leads.edit': ['enquiries.edit', 'career_applications.edit'],
  'leads.delete': ['enquiries.delete', 'career_applications.delete'],
  'settings.view': ['contact_details.view'],
  'settings.edit': ['contact_details.create', 'contact_details.edit', 'contact_details.delete'],
  'home_page.view': [
    'hero_section.view',
    'home_about.view',
    'technologies.view',
    'faqs.view',
    'vision_mission.view',
    'creatives.view',
    'graphics_logo.view',
    'home_projects.view',
  ],
  'home_page.create': [
    'hero_section.create',
    'home_about.create',
    'technologies.create',
    'faqs.create',
    'vision_mission.create',
    'creatives.create',
    'graphics_logo.create',
    'home_projects.create',
  ],
  'home_page.edit': [
    'hero_section.edit',
    'home_about.edit',
    'technologies.edit',
    'faqs.edit',
    'vision_mission.edit',
    'creatives.edit',
    'graphics_logo.edit',
    'home_projects.edit',
  ],
  'home_page.delete': [
    'hero_section.delete',
    'home_about.delete',
    'technologies.delete',
    'faqs.delete',
    'vision_mission.delete',
    'creatives.delete',
    'graphics_logo.delete',
    'home_projects.delete',
  ],
  'seo_page.view': [
    'seo_services.view',
    'seo_highlights.view',
    'seo_forms.view',
    'seo_processes.view',
    'seo_digital.view',
    'seo_optimization.view',
    'seo_strategy.view',
  ],
  'seo_page.create': [
    'seo_services.create',
    'seo_highlights.create',
    'seo_forms.create',
    'seo_processes.create',
    'seo_digital.create',
    'seo_optimization.create',
    'seo_strategy.create',
  ],
  'seo_page.edit': [
    'seo_services.edit',
    'seo_highlights.edit',
    'seo_forms.edit',
    'seo_processes.edit',
    'seo_digital.edit',
    'seo_optimization.edit',
    'seo_strategy.edit',
  ],
  'seo_page.delete': [
    'seo_services.delete',
    'seo_highlights.delete',
    'seo_forms.delete',
    'seo_processes.delete',
    'seo_digital.delete',
    'seo_optimization.delete',
    'seo_strategy.delete',
  ],
  'dev_page.view': [
    'dev_commerce.view',
    'dev_cornerstone.view',
    'dev_innovation.view',
    'dev_maintain.view',
    'dev_step.view',
  ],
  'dev_page.create': [
    'dev_commerce.create',
    'dev_cornerstone.create',
    'dev_innovation.create',
    'dev_maintain.create',
    'dev_step.create',
  ],
  'dev_page.edit': [
    'dev_commerce.edit',
    'dev_cornerstone.edit',
    'dev_innovation.edit',
    'dev_maintain.edit',
    'dev_step.edit',
  ],
  'dev_page.delete': [
    'dev_commerce.delete',
    'dev_cornerstone.delete',
    'dev_innovation.delete',
    'dev_maintain.delete',
    'dev_step.delete',
  ],
  'social_media.view': [
    'smm_facebook.view',
    'smm_benefit.view',
    'smm_youtube.view',
    'social_service.view',
  ],
  'social_media.create': [
    'smm_facebook.create',
    'smm_benefit.create',
    'smm_youtube.create',
    'social_service.create',
  ],
  'social_media.edit': [
    'smm_facebook.edit',
    'smm_benefit.edit',
    'smm_youtube.edit',
    'social_service.edit',
  ],
  'social_media.delete': [
    'smm_facebook.delete',
    'smm_benefit.delete',
    'smm_youtube.delete',
    'social_service.delete',
  ],
  'city_pages.view': [
    'cities.view',
    'approaches.view',
    'strategic_approaches.view',
    'city_services.view',
    'pricing_sections.view',
    'how_we_works.view',
    'city_projects.view',
    'why_choose_us.view',
    'city_faqs.view',
    'city_testimonials.view',
  ],
  'city_pages.create': [
    'cities.create',
    'approaches.create',
    'strategic_approaches.create',
    'city_services.create',
    'pricing_sections.create',
    'how_we_works.create',
    'city_projects.create',
    'why_choose_us.create',
    'city_faqs.create',
    'city_testimonials.create',
  ],
  'city_pages.edit': [
    'cities.edit',
    'approaches.edit',
    'strategic_approaches.edit',
    'city_services.edit',
    'pricing_sections.edit',
    'how_we_works.edit',
    'city_projects.edit',
    'why_choose_us.edit',
    'city_faqs.edit',
    'city_testimonials.edit',
  ],
  'city_pages.delete': [
    'cities.delete',
    'approaches.delete',
    'strategic_approaches.delete',
    'city_services.delete',
    'pricing_sections.delete',
    'how_we_works.delete',
    'city_projects.delete',
    'why_choose_us.delete',
    'city_faqs.delete',
    'city_testimonials.delete',
  ],
};

/**
 * Safely migrates and normalizes the RBAC schema & data without losing existing real records.
 */
export async function ensureRbacSetup() {
  if (!rbacInitPromise) {
    rbacInitPromise = runRbacMigration().catch((err) => {
      rbacInitPromise = null;
      throw err;
    });
  }
  return rbacInitPromise;
}

async function runRbacMigration() {
  const pool = getPool();

  // 1. Ensure columns on `users`, `roles`, `permissions`
  if (!(await columnExists('users', 'is_active'))) {
    await query(
      'ALTER TABLE `users` ADD COLUMN `is_active` TINYINT(1) NOT NULL DEFAULT 1 AFTER `password`'
    );
  }

  if (!(await columnExists('roles', 'description'))) {
    await query(
      'ALTER TABLE `roles` ADD COLUMN `description` VARCHAR(500) NULL AFTER `guard_name`'
    );
  }
  if (!(await columnExists('roles', 'is_active'))) {
    await query(
      'ALTER TABLE `roles` ADD COLUMN `is_active` TINYINT(1) NOT NULL DEFAULT 1 AFTER `description`'
    );
  }
  if (!(await columnExists('roles', 'is_system'))) {
    await query(
      'ALTER TABLE `roles` ADD COLUMN `is_system` TINYINT(1) NOT NULL DEFAULT 0 AFTER `is_active`'
    );
  }

  if (!(await columnExists('permissions', 'module'))) {
    await query(
      'ALTER TABLE `permissions` ADD COLUMN `module` VARCHAR(100) NULL AFTER `guard_name`'
    );
  }
  if (!(await columnExists('permissions', 'action'))) {
    await query(
      'ALTER TABLE `permissions` ADD COLUMN `action` VARCHAR(50) NULL AFTER `module`'
    );
  }
  if (!(await columnExists('permissions', 'description'))) {
    await query(
      'ALTER TABLE `permissions` ADD COLUMN `description` VARCHAR(255) NULL AFTER `action`'
    );
  }

  // 2. Ensure PK + AUTO_INCREMENT on `roles` & `permissions`
  if (!(await hasPrimaryKey('roles'))) {
    const zeroRoles = await query('SELECT name FROM `roles` WHERE id = 0');
    if (zeroRoles.length > 0) {
      const [{ maxId }] = await query('SELECT COALESCE(MAX(id), 0) AS maxId FROM `roles`');
      let nextId = Number(maxId) + 1;
      for (const r of zeroRoles) {
        await query('UPDATE `roles` SET id = ? WHERE id = 0 AND name = ? LIMIT 1', [nextId++, r.name]);
      }
    }
    await pool.query(
      'ALTER TABLE `roles` MODIFY COLUMN `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, ADD PRIMARY KEY (`id`)'
    );
  }

  if (!(await hasPrimaryKey('permissions'))) {
    const zeroPerms = await query('SELECT name FROM `permissions` WHERE id = 0');
    if (zeroPerms.length > 0) {
      const [{ maxId }] = await query('SELECT COALESCE(MAX(id), 0) AS maxId FROM `permissions`');
      let nextId = Number(maxId) + 1;
      for (const p of zeroPerms) {
        await query('UPDATE `permissions` SET id = ? WHERE id = 0 AND name = ? LIMIT 1', [nextId++, p.name]);
      }
    }
    await pool.query(
      'ALTER TABLE `permissions` MODIFY COLUMN `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT, ADD PRIMARY KEY (`id`)'
    );
  }

  // 3. Remove confirmed test/demo user (`testing@gmail.com`) and clean orphan pivots
  const dummyUsers = await query(
    "SELECT id FROM `users` WHERE LOWER(email) = 'testing@gmail.com'"
  );
  for (const du of dummyUsers) {
    await query('DELETE FROM `model_has_roles` WHERE `model_id` = ?', [du.id]);
    await query('DELETE FROM `model_has_permissions` WHERE `model_id` = ?', [du.id]);
    await query('DELETE FROM `users` WHERE `id` = ?', [du.id]);
  }

  await query('DELETE FROM `model_has_roles` WHERE `model_id` NOT IN (SELECT `id` FROM `users`)');
  await query('DELETE FROM `model_has_roles` WHERE `role_id` NOT IN (SELECT `id` FROM `roles`)');
  await query('DELETE FROM `model_has_permissions` WHERE `model_id` NOT IN (SELECT `id` FROM `users`)');
  await query('DELETE FROM `model_has_permissions` WHERE `permission_id` NOT IN (SELECT `id` FROM `permissions`)');
  await query('DELETE FROM `role_has_permissions` WHERE `role_id` NOT IN (SELECT `id` FROM `roles`)');
  await query('DELETE FROM `role_has_permissions` WHERE `permission_id` NOT IN (SELECT `id` FROM `permissions`)');

  for (const pivot of [
    { table: 'model_has_roles', cols: ['role_id', 'model_type', 'model_id'] },
    { table: 'model_has_permissions', cols: ['permission_id', 'model_type', 'model_id'] },
    { table: 'role_has_permissions', cols: ['permission_id', 'role_id'] },
  ]) {
    if (!(await hasPrimaryKey(pivot.table))) {
      const existingRows = await query(
        `SELECT DISTINCT ${pivot.cols.map((c) => `\`${c}\``).join(', ')} FROM \`${pivot.table}\``
      );
      await query(`DELETE FROM \`${pivot.table}\``);
      const colList = pivot.cols.map((c) => `\`${c}\``).join(', ');
      const placeholders = pivot.cols.map(() => '?').join(', ');
      for (const row of existingRows) {
        await query(
          `INSERT INTO \`${pivot.table}\` (${colList}) VALUES (${placeholders})`,
          pivot.cols.map((c) => row[c])
        );
      }
      await pool.query(`ALTER TABLE \`${pivot.table}\` ADD PRIMARY KEY (${colList})`);
    }
  }

  if (!(await indexExists('roles', 'uq_roles_name'))) {
    await pool.query('ALTER TABLE `roles` ADD UNIQUE KEY `uq_roles_name` (`name`)');
  }
  if (!(await indexExists('permissions', 'uq_permissions_name'))) {
    await pool.query('ALTER TABLE `permissions` ADD UNIQUE KEY `uq_permissions_name` (`name`)');
  }

  // 4. Seed all granular per-menu permissions
  const defaultPerms = getAllDefaultPermissions();
  for (const p of defaultPerms) {
    await query(
      `INSERT INTO \`permissions\` (\`name\`, \`guard_name\`, \`module\`, \`action\`, \`description\`, \`created_at\`, \`updated_at\`)
       VALUES (?, 'web', ?, ?, ?, NOW(), NOW())
       ON DUPLICATE KEY UPDATE \`module\` = VALUES(\`module\`), \`action\` = VALUES(\`action\`), \`description\` = VALUES(\`description\`)`,
      [p.name, p.module, p.action, p.description]
    );
  }

  // 5. Expand coarse permissions (leads.*, home_page.*, seo_page.*, dev_page.*, social_media.*, city_pages.*, settings.*)
  //    into granular per-menu permissions and remove obsolete coarse keys
  const allPerms = await query('SELECT id, name FROM `permissions`');
  const permIdByName = new Map(allPerms.map((p) => [p.name, p.id]));

  const coarseNames = Object.keys(COARSE_PERMISSION_EXPANSION);
  const existingCoarse = allPerms.filter((p) => coarseNames.includes(p.name));

  for (const oldPerm of existingCoarse) {
    const targets = COARSE_PERMISSION_EXPANSION[oldPerm.name] || [];

    const roleLinks = await query('SELECT role_id FROM `role_has_permissions` WHERE permission_id = ?', [oldPerm.id]);
    for (const link of roleLinks) {
      for (const tName of targets) {
        const targetId = permIdByName.get(tName);
        if (targetId) {
          await query(
            'INSERT IGNORE INTO `role_has_permissions` (permission_id, role_id) VALUES (?, ?)',
            [targetId, link.role_id]
          );
        }
      }
    }

    const modelLinks = await query(
      'SELECT model_type, model_id FROM `model_has_permissions` WHERE permission_id = ?',
      [oldPerm.id]
    );
    for (const link of modelLinks) {
      for (const tName of targets) {
        const targetId = permIdByName.get(tName);
        if (targetId) {
          await query(
            'INSERT IGNORE INTO `model_has_permissions` (permission_id, model_type, model_id) VALUES (?, ?, ?)',
            [targetId, link.model_type, link.model_id]
          );
        }
      }
    }

    await query('DELETE FROM `role_has_permissions` WHERE permission_id = ?', [oldPerm.id]);
    await query('DELETE FROM `model_has_permissions` WHERE permission_id = ?', [oldPerm.id]);
    await query('DELETE FROM `permissions` WHERE id = ?', [oldPerm.id]);
  }

  // Clean up incorrect old Moderator demo grants (`roles.*`, `users.*`) if present
  const [modRole] = await query("SELECT id FROM `roles` WHERE name = 'Moderator' LIMIT 1");
  if (modRole) {
    await query(
      `DELETE rhp FROM \`role_has_permissions\` rhp
       JOIN \`permissions\` p ON rhp.permission_id = p.id
       WHERE rhp.role_id = ? AND (p.name LIKE 'users.%' OR p.name LIKE 'roles.%' OR p.name LIKE 'permissions.%')`,
      [modRole.id]
    );
  }

  // Ensure Super Admin role exists, is protected, and holds all permissions
  const existingSuperAdmin = await query("SELECT id FROM `roles` WHERE LOWER(name) = 'super admin' LIMIT 1");
  let superAdminRoleId;
  if (existingSuperAdmin.length === 0) {
    const res = await query(
      `INSERT INTO \`roles\` (\`name\`, \`guard_name\`, \`description\`, \`is_active\`, \`is_system\`, \`created_at\`, \`updated_at\`)
       VALUES ('Super Admin', 'web', 'Unrestricted system administrator with full access to all modules, users, roles, and permissions.', 1, 1, NOW(), NOW())`
    );
    superAdminRoleId = res.insertId;
  } else {
    superAdminRoleId = existingSuperAdmin[0].id;
    await query(
      `UPDATE \`roles\` SET \`is_system\` = 1, \`is_active\` = 1,
       \`description\` = 'Unrestricted system administrator with full access to all modules, users, roles, and permissions.'
       WHERE id = ?`,
      [superAdminRoleId]
    );
  }

  const refreshedPerms = await query('SELECT id, name FROM `permissions`');
  for (const p of refreshedPerms) {
    await query(
      'INSERT IGNORE INTO `role_has_permissions` (permission_id, role_id) VALUES (?, ?)',
      [p.id, superAdminRoleId]
    );
  }

  // Ensure primary Super Admin account (admin@digitalnawab.com) has Super Admin role cleanly
  const [primarySuperUser] = await query(
    "SELECT id FROM `users` WHERE email = 'admin@digitalnawab.com' LIMIT 1"
  );
  if (primarySuperUser) {
    await query(
      "INSERT IGNORE INTO `model_has_roles` (role_id, model_type, model_id) VALUES (?, 'App\\\\Models\\\\User', ?)",
      [superAdminRoleId, primarySuperUser.id]
    );
  }

  // Ensure `admin` role is marked system-protected (cannot be deleted), without auto-granting new permissions
  const [adminRole] = await query("SELECT id FROM `roles` WHERE name = 'admin' LIMIT 1");
  if (adminRole) {
    await query(
      `UPDATE \`roles\` SET \`is_system\` = 1,
       \`description\` = COALESCE(\`description\`, 'Operational admin role whose accessible modules and actions are configured by Super Admin.')
       WHERE id = ?`,
      [adminRole.id]
    );
  }
}

/**
 * Resolves an array of role IDs or role names into unique `{ id, name }` role records.
 */
export async function resolveRoleRecords(rolesInput = []) {
  if (!Array.isArray(rolesInput) || rolesInput.length === 0) return [];
  const allRoles = await query('SELECT id, name FROM `roles`');
  const byId = new Map(allRoles.map((r) => [String(r.id), r]));
  const byName = new Map(allRoles.map((r) => [String(r.name).toLowerCase(), r]));
  const seen = new Map();

  for (const raw of rolesInput) {
    if (raw === null || raw === undefined) continue;
    const key = String(raw).trim();
    if (!key) continue;
    const matched = byId.get(key) || byName.get(key.toLowerCase());
    if (matched && !seen.has(matched.id)) {
      seen.set(matched.id, matched);
    }
  }
  return Array.from(seen.values());
}
