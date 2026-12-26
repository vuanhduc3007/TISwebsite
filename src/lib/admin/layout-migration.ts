// Third additive Admin CMS migration: editable page layouts (page builder).
// Each statement is idempotent so an interrupted run can be repeated; the
// version row is written last. It requires 002_admin_content.
import type { MigrationConnection } from "./content-migration";

export const LAYOUT_MIGRATION_VERSION = "003_page_layouts";
const PREREQUISITE_VERSION = "002_admin_content";

export const LAYOUT_MIGRATION_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS page_layouts (
    page_key VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
    draft_json JSON NULL,
    draft_version INT UNSIGNED NOT NULL DEFAULT 0,
    draft_updated_at TIMESTAMP NULL,
    draft_updated_by VARCHAR(191) NULL,
    published_json JSON NULL,
    published_at TIMESTAMP NULL,
    published_by VARCHAR(191) NULL
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS page_layout_revisions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    page_key VARCHAR(32) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
    layout_json JSON NOT NULL,
    published_by VARCHAR(191) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_page_layout_revisions_key (page_key, id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
] as const;

export class LayoutMigrationRefusal extends Error {
  readonly code: string;
  constructor(code: string) {
    super(code);
    this.name = "LayoutMigrationRefusal";
    this.code = code;
  }
}

async function versionExists(connection: MigrationConnection, version: string) {
  const [rows] = await connection.execute("SELECT COUNT(*) AS count FROM admin_schema_migrations WHERE version = ?", [version]);
  return Number((rows as Array<Record<string, unknown>>)[0]?.count) === 1;
}

export async function applyLayoutMigration(connection: MigrationConnection) {
  if (!await versionExists(connection, PREREQUISITE_VERSION)) throw new LayoutMigrationRefusal("PREREQUISITE_MISSING");
  if (await versionExists(connection, LAYOUT_MIGRATION_VERSION)) return { status: "already_applied" as const };
  for (const statement of LAYOUT_MIGRATION_STATEMENTS) await connection.query(statement);
  await connection.execute("INSERT IGNORE INTO admin_schema_migrations (version) VALUES (?)", [LAYOUT_MIGRATION_VERSION]);
  return { status: "applied" as const };
}
