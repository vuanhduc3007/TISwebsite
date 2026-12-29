// Fourth additive Admin CMS migration: product specifications compared with the
// manufacturers' datasheets (data/product-specs.json).
//
// The seeded descriptions and specifications were guessed from product names.
// A product is only updated when both its id and its name still match the file
// and nobody has edited it in the Admin. The replaced values stay in
// product_specs_backup so the change can be undone.
import type { RowDataPacket } from "mysql2";
import type { MigrationConnection } from "./content-migration";

export const SPECS_MIGRATION_VERSION = "004_verified_specs";
const PREREQUISITE_VERSION = "003_page_layouts";

export type ProductSpecEntry = {
  id: number;
  name: string;
  status: string;
  sourceUrl: string | null;
  description: string | null;
  specifications: Array<{ label: string; value: string }>;
};

/** The transactional subset of a mysql2 connection this migration needs. */
export type SpecsMigrationConnection = MigrationConnection & {
  beginTransaction(): Promise<unknown>;
  commit(): Promise<unknown>;
  rollback(): Promise<unknown>;
};

export const SPECS_BACKUP_TABLE = `CREATE TABLE IF NOT EXISTS product_specs_backup (
    product_id INT NOT NULL PRIMARY KEY,
    description TEXT NULL,
    specifications JSON NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`;

export const SPECS_COLUMNS = {
  specs_source_url: "ALTER TABLE products ADD COLUMN specs_source_url VARCHAR(512) NULL",
  specs_verified_at: "ALTER TABLE products ADD COLUMN specs_verified_at TIMESTAMP NULL"
} as const;

export class SpecsMigrationRefusal extends Error {
  readonly code: string;
  constructor(code: string) {
    super(code);
    this.name = "SpecsMigrationRefusal";
    this.code = code;
  }
}

type Row = Record<string, unknown>;

async function select(connection: MigrationConnection, sql: string, values: Array<string | number> = []) {
  const [rows] = await connection.execute(sql, values);
  return rows as RowDataPacket[] as Row[];
}

async function versionExists(connection: MigrationConnection, version: string) {
  return Number((await select(connection, "SELECT COUNT(*) AS count FROM admin_schema_migrations WHERE version = ?", [version]))[0]?.count) === 1;
}

/** Names are compared without regard to spacing or Unicode composition. */
function sameName(left: unknown, right: string) {
  const clean = (value: string) => value.normalize("NFC").replace(/\s+/g, " ").trim();
  return typeof left === "string" && clean(left) === clean(right);
}

export async function applySpecsMigration(connection: SpecsMigrationConnection, entries: readonly ProductSpecEntry[]) {
  if (!await versionExists(connection, PREREQUISITE_VERSION)) throw new SpecsMigrationRefusal("PREREQUISITE_MISSING");
  if (await versionExists(connection, SPECS_MIGRATION_VERSION)) return { status: "already_applied" as const };

  const verified = entries.filter((entry) => entry.status === "verified" && entry.specifications.length > 0);
  if (new Set(verified.map((entry) => entry.id)).size !== verified.length) throw new SpecsMigrationRefusal("DUPLICATE_PRODUCT");

  // DDL commits implicitly in MySQL, so it runs before the transaction and each
  // step can be repeated after an interruption.
  await connection.query(SPECS_BACKUP_TABLE);
  const columns = new Set((await select(connection, "SELECT COLUMN_NAME AS name FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'products'")).map((row) => String(row.name)));
  for (const [column, statement] of Object.entries(SPECS_COLUMNS)) if (!columns.has(column)) await connection.query(statement);

  const updated: number[] = [];
  const nameChanged: number[] = [];
  const editedInAdmin: number[] = [];
  await connection.beginTransaction();
  try {
    const edited = new Set((await select(connection, "SELECT DISTINCT resource_id AS id FROM admin_audit_logs WHERE resource_type = 'product' AND action IN ('create', 'update')")).map((row) => Number(row.id)));
    const names = new Map((await select(connection, "SELECT id, name FROM products FOR UPDATE")).map((row) => [Number(row.id), row.name]));
    for (const entry of verified) {
      if (!sameName(names.get(entry.id), entry.name)) { nameChanged.push(entry.id); continue; }
      if (edited.has(entry.id)) { editedInAdmin.push(entry.id); continue; }
      await connection.execute("INSERT IGNORE INTO product_specs_backup (product_id, description, specifications) SELECT id, description, specifications FROM products WHERE id = ?", [entry.id]);
      await connection.execute(
        "UPDATE products SET description = ?, specifications = ?, specs_source_url = ?, specs_verified_at = CURRENT_TIMESTAMP WHERE id = ?",
        [entry.description ?? "", JSON.stringify(entry.specifications), entry.sourceUrl ?? "", entry.id]
      );
      updated.push(entry.id);
    }
    await connection.execute("INSERT IGNORE INTO admin_schema_migrations (version) VALUES (?)", [SPECS_MIGRATION_VERSION]);
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  }
  return { status: "applied" as const, updated: updated.length, nameChanged, editedInAdmin };
}
