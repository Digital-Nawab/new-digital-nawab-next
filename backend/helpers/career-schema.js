import { query, getPool } from '../database/db.js';

let schemaInitPromise = null;

async function columnExists(table, column) {
  const rows = await query(
    `SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ? LIMIT 1`,
    [table, column]
  );
  return Array.isArray(rows) && rows.length > 0;
}

async function getColumnType(table, column) {
  const rows = await query(
    `SELECT COLUMN_TYPE FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ? LIMIT 1`,
    [table, column]
  );
  return rows?.[0]?.COLUMN_TYPE || '';
}

async function foreignKeyExists(table, constraintName) {
  const rows = await query(
    `SELECT 1 FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND CONSTRAINT_NAME = ? LIMIT 1`,
    [table, constraintName]
  );
  return Array.isArray(rows) && rows.length > 0;
}

export function parseJsonArrayField(val, fallback = []) {
  if (!val) return fallback;
  let current = val;
  for (let i = 0; i < 2; i++) {
    if (Array.isArray(current)) {
      return current.map((item) => (typeof item === 'string' ? item.trim() : item)).filter(Boolean);
    }
    if (typeof current === 'string') {
      const trimmed = current.trim();
      if (!trimmed) return fallback;
      try {
        current = JSON.parse(trimmed);
      } catch {
        return trimmed
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean);
      }
    } else {
      return fallback;
    }
  }
  return Array.isArray(current) ? current.filter(Boolean) : fallback;
}

/**
 * Safely migrates and ensures the relational Career & Recruitment schema:
 * - career_departments
 * - career_positions (belongs to career_departments)
 * - career_experience_levels
 * - extends careers (preserves all existing records)
 * - extends careerform (preserves all existing applications & resumes)
 */
export async function ensureCareerSchema() {
  if (!schemaInitPromise) {
    schemaInitPromise = runCareerSchemaMigration().catch((err) => {
      schemaInitPromise = null;
      throw err;
    });
  }
  return schemaInitPromise;
}

async function runCareerSchemaMigration() {
  const pool = getPool();

  // 1. Departments master table
  await query(`
    CREATE TABLE IF NOT EXISTS \`career_departments\` (
      \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      \`name\` VARCHAR(150) NOT NULL,
      \`is_active\` TINYINT(1) NOT NULL DEFAULT 1,
      \`deleted_at\` TIMESTAMP NULL DEFAULT NULL,
      \`created_at\` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (\`id\`),
      INDEX \`idx_career_departments_active\` (\`is_active\`, \`deleted_at\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  // 2. Positions master table (every position belongs to a department)
  await query(`
    CREATE TABLE IF NOT EXISTS \`career_positions\` (
      \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      \`department_id\` BIGINT UNSIGNED NOT NULL,
      \`name\` VARCHAR(150) NOT NULL,
      \`is_active\` TINYINT(1) NOT NULL DEFAULT 1,
      \`deleted_at\` TIMESTAMP NULL DEFAULT NULL,
      \`created_at\` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (\`id\`),
      INDEX \`idx_career_positions_dept\` (\`department_id\`, \`is_active\`, \`deleted_at\`),
      CONSTRAINT \`fk_career_positions_department\`
        FOREIGN KEY (\`department_id\`) REFERENCES \`career_departments\` (\`id\`)
        ON DELETE RESTRICT ON UPDATE CASCADE
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  // 3. Experience levels master table (optionally linked to a Department, or NULL for all departments)
  await query(`
    CREATE TABLE IF NOT EXISTS \`career_experience_levels\` (
      \`id\` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
      \`department_id\` BIGINT UNSIGNED NULL DEFAULT NULL,
      \`name\` VARCHAR(120) NOT NULL,
      \`sort_order\` INT NOT NULL DEFAULT 0,
      \`is_active\` TINYINT(1) NOT NULL DEFAULT 1,
      \`deleted_at\` TIMESTAMP NULL DEFAULT NULL,
      \`created_at\` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
      \`updated_at\` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      PRIMARY KEY (\`id\`),
      INDEX \`idx_career_exp_active\` (\`is_active\`, \`deleted_at\`, \`sort_order\`)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  if (!(await columnExists('career_experience_levels', 'department_id'))) {
    await pool.query(
      'ALTER TABLE `career_experience_levels` ADD COLUMN `department_id` BIGINT UNSIGNED NULL DEFAULT NULL AFTER `id`'
    );
  }
  if (!(await foreignKeyExists('career_experience_levels', 'fk_career_exp_department'))) {
    await pool.query(
      `ALTER TABLE \`career_experience_levels\`
       ADD CONSTRAINT \`fk_career_exp_department\`
       FOREIGN KEY (\`department_id\`) REFERENCES \`career_departments\` (\`id\`)
       ON DELETE SET NULL ON UPDATE CASCADE`
    );
  }

  // 4. Extend `careers` table safely without dropping or resetting existing rows
  const jobTypeCol = await getColumnType('careers', 'job_type');
  if (jobTypeCol && (!jobTypeCol.includes('contract') || !jobTypeCol.includes('internship'))) {
    await pool.query(
      `ALTER TABLE \`careers\`
       MODIFY COLUMN \`job_type\` ENUM('full-time','part-time','contract','internship') NOT NULL DEFAULT 'full-time'`
    );
  }

  const careerAlterCols = [
    ['department_id', 'ADD COLUMN `department_id` BIGINT UNSIGNED NULL AFTER `id`'],
    ['position_id', 'ADD COLUMN `position_id` BIGINT UNSIGNED NULL AFTER `department_id`'],
    ['experience_level_id', 'ADD COLUMN `experience_level_id` BIGINT UNSIGNED NULL AFTER `position_id`'],
    ['min_experience', 'ADD COLUMN `min_experience` DECIMAL(4,1) NULL DEFAULT NULL AFTER `experience_level_id`'],
    ['max_experience', 'ADD COLUMN `max_experience` DECIMAL(4,1) NULL DEFAULT NULL AFTER `min_experience`'],
    ['required_skills', 'ADD COLUMN `required_skills` LONGTEXT NULL AFTER `about_role`'],
    ['qualifications', 'ADD COLUMN `qualifications` LONGTEXT NULL AFTER `requirements`'],
    ['openings_count', 'ADD COLUMN `openings_count` INT NOT NULL DEFAULT 1 AFTER `benefits_perks`'],
    ['salary_range', 'ADD COLUMN `salary_range` VARCHAR(150) NULL DEFAULT NULL AFTER `openings_count`'],
    ['application_deadline', 'ADD COLUMN `application_deadline` DATE NULL DEFAULT NULL AFTER `salary_range`'],
    ['status', "ADD COLUMN `status` ENUM('draft','published','closed') NOT NULL DEFAULT 'published' AFTER `application_deadline`"],
    ['deleted_at', 'ADD COLUMN `deleted_at` TIMESTAMP NULL DEFAULT NULL AFTER `updated_at`'],
  ];

  for (const [colName, ddl] of careerAlterCols) {
    if (!(await columnExists('careers', colName))) {
      await pool.query(`ALTER TABLE \`careers\` ${ddl}`);
    }
  }

  if (!(await foreignKeyExists('careers', 'fk_careers_department'))) {
    await pool.query(
      `ALTER TABLE \`careers\`
       ADD CONSTRAINT \`fk_careers_department\`
       FOREIGN KEY (\`department_id\`) REFERENCES \`career_departments\` (\`id\`)
       ON DELETE SET NULL ON UPDATE CASCADE`
    );
  }
  if (!(await foreignKeyExists('careers', 'fk_careers_position'))) {
    await pool.query(
      `ALTER TABLE \`careers\`
       ADD CONSTRAINT \`fk_careers_position\`
       FOREIGN KEY (\`position_id\`) REFERENCES \`career_positions\` (\`id\`)
       ON DELETE SET NULL ON UPDATE CASCADE`
    );
  }
  if (!(await foreignKeyExists('careers', 'fk_careers_experience_level'))) {
    await pool.query(
      `ALTER TABLE \`careers\`
       ADD CONSTRAINT \`fk_careers_experience_level\`
       FOREIGN KEY (\`experience_level_id\`) REFERENCES \`career_experience_levels\` (\`id\`)
       ON DELETE SET NULL ON UPDATE CASCADE`
    );
  }

  // 5. Extend `careerform` table safely without touching existing applications
  const cfAlterCols = [
    ['department_id', 'ADD COLUMN `department_id` BIGINT UNSIGNED NULL AFTER `career_id`'],
    ['position_id', 'ADD COLUMN `position_id` BIGINT UNSIGNED NULL AFTER `department_id`'],
    ['department_name', 'ADD COLUMN `department_name` VARCHAR(150) NULL DEFAULT NULL AFTER `position_id`'],
    ['position_name', 'ADD COLUMN `position_name` VARCHAR(150) NULL DEFAULT NULL AFTER `department_name`'],
    ['applied_at', 'ADD COLUMN `applied_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP AFTER `status`'],
  ];

  for (const [colName, ddl] of cfAlterCols) {
    if (!(await columnExists('careerform', colName))) {
      await pool.query(`ALTER TABLE \`careerform\` ${ddl}`);
    }
  }

  // Ensure year_of_experience accepts nullable and decimal values (e.g. 0, 0.5, 1.5)
  const yoeCol = await getColumnType('careerform', 'year_of_experience');
  if (yoeCol && !yoeCol.toLowerCase().includes('decimal')) {
    await pool.query(
      'ALTER TABLE `careerform` MODIFY COLUMN `year_of_experience` DECIMAL(4,1) NULL DEFAULT NULL'
    );
  }

  // Expand status enum cleanly to support New, Under Review, Shortlisted, Interview Scheduled, Selected, Rejected
  const cfStatusCol = await getColumnType('careerform', 'status');
  if (cfStatusCol && !cfStatusCol.includes('under_review')) {
    await pool.query(
      `ALTER TABLE \`careerform\`
       MODIFY COLUMN \`status\` ENUM('new','under_review','shortlisted','interview_scheduled','selected','rejected','reviewed','interviewed') NOT NULL DEFAULT 'new'`
    );
    await query(`UPDATE \`careerform\` SET \`status\` = 'under_review' WHERE \`status\` = 'reviewed'`);
    await query(`UPDATE \`careerform\` SET \`status\` = 'interview_scheduled' WHERE \`status\` = 'interviewed'`);
    await pool.query(
      `ALTER TABLE \`careerform\`
       MODIFY COLUMN \`status\` ENUM('new','under_review','shortlisted','interview_scheduled','selected','rejected') NOT NULL DEFAULT 'new'`
    );
  }

  if (!(await foreignKeyExists('careerform', 'fk_careerform_department'))) {
    await pool.query(
      `ALTER TABLE \`careerform\`
       ADD CONSTRAINT \`fk_careerform_department\`
       FOREIGN KEY (\`department_id\`) REFERENCES \`career_departments\` (\`id\`)
       ON DELETE SET NULL ON UPDATE CASCADE`
    );
  }
  if (!(await foreignKeyExists('careerform', 'fk_careerform_position'))) {
    await pool.query(
      `ALTER TABLE \`careerform\`
       ADD CONSTRAINT \`fk_careerform_position\`
       FOREIGN KEY (\`position_id\`) REFERENCES \`career_positions\` (\`id\`)
       ON DELETE SET NULL ON UPDATE CASCADE`
    );
  }
}

export function formatCareerRecord(row) {
  if (!row) return null;
  const responsibilities = parseJsonArrayField(row.responsibilities, []);
  const requirements = parseJsonArrayField(row.requirements, []);
  const requiredSkills = parseJsonArrayField(row.required_skills, []);
  const parsedQualifications = parseJsonArrayField(row.qualifications, []);
  const qualifications = parsedQualifications.length > 0 ? parsedQualifications : requirements;
  const benefits_perks = parseJsonArrayField(row.benefits_perks, []);

  return {
    ...row,
    department_name: row.department_name || '',
    position_name: row.position_name || row.desig || '',
    experience_level_name: row.experience_level_name || '',
    responsibilities,
    requirements,
    required_skills: requiredSkills,
    qualifications,
    benefits_perks,
    openings_count: Number(row.openings_count) || 1,
    min_experience: row.min_experience !== null && row.min_experience !== undefined ? Number(row.min_experience) : null,
    max_experience: row.max_experience !== null && row.max_experience !== undefined ? Number(row.max_experience) : null,
    status: row.status || 'published',
  };
}
