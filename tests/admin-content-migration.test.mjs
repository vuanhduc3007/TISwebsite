import assert from "node:assert/strict";
import { test } from "node:test";
import { applyContentMigration, CONTENT_MIGRATION_STATEMENTS, ContentMigrationRefusal } from "../src/lib/admin/content-migration.ts";
import { isMaintenanceRequestAuthorized, maintenanceActionValue } from "../src/lib/admin/maintenance-token.ts";

const topics = [
  { id: "topic-a", category: "solar", title: "A", summary: "Sa", checks: ["one", "two"], icon: "sun" },
  { id: "topic-b", category: "wifi", title: "B", summary: "Sb", checks: ["three"], icon: "wifi" }
];

class FakeConnection {
  constructor({ version = "8.0.43", versions = ["001_admin_cms"], existingTopics = 0, failOn = null } = {}) {
    this.version = version;
    this.versions = new Set(versions);
    this.topicCount = existingTopics;
    this.failOn = failOn;
    this.statements = [];
    this.inserted = [];
  }
  async query(sql) {
    this.statements.push(sql);
    if (this.failOn && sql.includes(this.failOn)) throw Object.assign(new Error("fail"), { code: "ER_FAKE" });
    if (sql.startsWith("SELECT VERSION()")) return [[{ version: this.version }], []];
    if (sql.startsWith("SELECT COUNT(*) AS count FROM support_topics")) return [[{ count: this.topicCount }], []];
    return [[], []];
  }
  async execute(sql, values = []) {
    this.statements.push(sql);
    if (sql.includes("FROM admin_schema_migrations")) return [[{ count: this.versions.has(values[0]) ? 1 : 0 }], []];
    if (sql.startsWith("INSERT IGNORE INTO support_topics")) { this.inserted.push(values); return [{ affectedRows: 1 }, []]; }
    if (sql.startsWith("INSERT IGNORE INTO admin_schema_migrations")) { this.versions.add(values[0]); return [{ affectedRows: 1 }, []]; }
    throw new Error(`Unexpected statement: ${sql}`);
  }
}

test("content migration creates the three tables, seeds topics and records the version last", async () => {
  const connection = new FakeConnection();
  const result = await applyContentMigration(connection, topics);
  assert.deepEqual(result, { status: "applied", seededSupportTopics: 2 });
  for (const statement of CONTENT_MIGRATION_STATEMENTS) assert.ok(connection.statements.includes(statement));
  assert.ok(CONTENT_MIGRATION_STATEMENTS.every((statement) => statement.startsWith("CREATE TABLE IF NOT EXISTS")));
  assert.deepEqual(connection.inserted[0], ["topic-a", "solar", "A", "Sa", JSON.stringify(["one", "two"]), "sun", 10]);
  assert.ok(connection.statements.at(-1).startsWith("INSERT IGNORE INTO admin_schema_migrations"));
  assert.ok(connection.versions.has("002_admin_content"));
});

test("content migration is a no-op once applied and does not reseed existing topics", async () => {
  const applied = new FakeConnection({ versions: ["001_admin_cms", "002_admin_content"] });
  assert.deepEqual(await applyContentMigration(applied, topics), { status: "already_applied", seededSupportTopics: 0 });
  assert.ok(!applied.statements.some((statement) => statement.startsWith("CREATE TABLE")));

  const partial = new FakeConnection({ existingTopics: 4 });
  assert.deepEqual(await applyContentMigration(partial, topics), { status: "applied", seededSupportTopics: 0 });
  assert.equal(partial.inserted.length, 0);
});

test("content migration refuses without MySQL 8 or the 001 migration, and stops before recording on failure", async () => {
  await assert.rejects(applyContentMigration(new FakeConnection({ version: "5.7.40" }), topics), (error) => error instanceof ContentMigrationRefusal && error.code === "MYSQL_VERSION");
  await assert.rejects(applyContentMigration(new FakeConnection({ versions: [] }), topics), (error) => error instanceof ContentMigrationRefusal && error.code === "PREREQUISITE_MISSING");
  const failing = new FakeConnection({ failOn: "support_topics (" });
  await assert.rejects(applyContentMigration(failing, topics), { code: "ER_FAKE" });
  assert.ok(!failing.versions.has("002_admin_content"));
});

test("maintenance endpoint token is required, long enough and compared exactly", () => {
  const token = "m".repeat(40);
  assert.equal(isMaintenanceRequestAuthorized(`Bearer ${token}`, {}), false);
  assert.equal(isMaintenanceRequestAuthorized("Bearer short", { ADMIN_MAINTENANCE_TOKEN: "short" }), false);
  assert.equal(isMaintenanceRequestAuthorized(null, { ADMIN_MAINTENANCE_TOKEN: token }), false);
  assert.equal(isMaintenanceRequestAuthorized(`Bearer ${token}x`, { ADMIN_MAINTENANCE_TOKEN: token }), false);
  assert.equal(isMaintenanceRequestAuthorized(`Bearer ${token}`, { ADMIN_MAINTENANCE_TOKEN: token }), true);
  assert.equal(maintenanceActionValue("migrate-content"), "migrate-content");
  assert.equal(maintenanceActionValue("recover-owner"), "recover-owner");
  assert.equal(maintenanceActionValue("drop-everything"), null);
  assert.equal(maintenanceActionValue(42), null);
});
