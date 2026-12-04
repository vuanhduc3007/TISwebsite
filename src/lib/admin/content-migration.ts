// Second additive Admin CMS migration: contact inbox, support topics and
// editable company information. Every statement is idempotent so a run that
// stopped part-way can be repeated safely; the version row is written last.
export const CONTENT_MIGRATION_VERSION = "002_admin_content";
const PREREQUISITE_VERSION = "001_admin_cms";

export const CONTENT_MIGRATION_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS contact_messages (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    phone VARCHAR(40) NOT NULL,
    need TEXT NOT NULL,
    status ENUM('new', 'read', 'done') NOT NULL DEFAULT 'new',
    email_status ENUM('pending', 'sent', 'failed') NOT NULL DEFAULT 'pending',
    ip_hash VARCHAR(128) CHARACTER SET ascii COLLATE ascii_bin NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_contact_messages_status (status, created_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS support_topics (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(191) NOT NULL,
    category ENUM('solar', 'wifi') NOT NULL,
    title VARCHAR(255) NOT NULL,
    summary TEXT NOT NULL,
    checks JSON NOT NULL,
    icon ENUM('sun', 'bolt', 'battery', 'wifi', 'router', 'shield') NOT NULL DEFAULT 'sun',
    status ENUM('draft', 'published') NOT NULL DEFAULT 'published',
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_support_topics_slug (slug),
    INDEX idx_support_topics_public (status, category, sort_order, id)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS site_settings (
    setting_key VARCHAR(64) NOT NULL PRIMARY KEY,
    setting_value TEXT NOT NULL,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`
] as const;

type Rows = Array<Record<string, unknown>>;
export type MigrationConnection = {
  query(sql: string, values?: unknown[]): Promise<[unknown, unknown]>;
  execute(sql: string, values?: unknown[]): Promise<[unknown, unknown]>;
};

export class ContentMigrationRefusal extends Error {
  readonly code: string;
  constructor(code: string) {
    super(code);
    this.name = "ContentMigrationRefusal";
    this.code = code;
  }
}

async function versionExists(connection: MigrationConnection, version: string) {
  const [rows] = await connection.execute("SELECT COUNT(*) AS count FROM admin_schema_migrations WHERE version = ?", [version]);
  return Number((rows as Rows)[0]?.count) === 1;
}

export type SeedSupportTopic = {
  id: string;
  category: string;
  title: string;
  summary: string;
  checks: readonly string[];
  icon: string;
};

export function seedSupportTopicRows(supportTopics: readonly SeedSupportTopic[]) {
  return supportTopics.map((topic, index) => [
    topic.id,
    topic.category,
    topic.title,
    topic.summary,
    JSON.stringify(topic.checks),
    topic.icon,
    (index + 1) * 10
  ]);
}

export async function applyContentMigration(connection: MigrationConnection, seedTopics: readonly SeedSupportTopic[]) {
  const [serverRows] = await connection.query("SELECT VERSION() AS version");
  if (!String((serverRows as Rows)[0]?.version ?? "").startsWith("8.")) throw new ContentMigrationRefusal("MYSQL_VERSION");
  if (!await versionExists(connection, PREREQUISITE_VERSION)) throw new ContentMigrationRefusal("PREREQUISITE_MISSING");
  if (await versionExists(connection, CONTENT_MIGRATION_VERSION)) return { status: "already_applied" as const, seededSupportTopics: 0 };

  for (const statement of CONTENT_MIGRATION_STATEMENTS) await connection.query(statement);

  const [countRows] = await connection.query("SELECT COUNT(*) AS count FROM support_topics");
  let seededSupportTopics = 0;
  if (Number((countRows as Rows)[0]?.count) === 0) {
    for (const row of seedSupportTopicRows(seedTopics)) {
      await connection.execute(
        "INSERT IGNORE INTO support_topics (slug, category, title, summary, checks, icon, status, sort_order) VALUES (?, ?, ?, ?, ?, ?, 'published', ?)",
        row
      );
      seededSupportTopics += 1;
    }
  }
  await connection.execute("INSERT IGNORE INTO admin_schema_migrations (version) VALUES (?)", [CONTENT_MIGRATION_VERSION]);
  return { status: "applied" as const, seededSupportTopics };
}
