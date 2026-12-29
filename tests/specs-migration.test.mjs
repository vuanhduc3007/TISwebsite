import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { applySpecsMigration, SPECS_MIGRATION_VERSION, SpecsMigrationRefusal } from "../src/lib/admin/specs-migration.ts";

const entry = (id, name, extra = {}) => ({ id, name, status: "verified", sourceUrl: "https://maker.example/a.pdf", description: "Mô tả", specifications: [{ label: "Số MPPT", value: "2" }], ...extra });

class FakeConnection {
  constructor({ versions = ["003_page_layouts"], products = {}, edited = [], columns = ["id", "name"], failUpdate = false } = {}) {
    Object.assign(this, { versions: new Set(versions), products, edited, columns, failUpdate, log: [], updates: new Map(), backups: [] });
  }
  async beginTransaction() { this.log.push("BEGIN"); }
  async commit() { this.log.push("COMMIT"); }
  async rollback() { this.log.push("ROLLBACK"); }
  async query(sql) { this.log.push(sql.split("\n")[0]); return [[], []]; }
  async execute(sql, values = []) {
    if (sql.includes("COUNT(*)")) return [[{ count: this.versions.has(values[0]) ? 1 : 0 }], []];
    if (sql.includes("information_schema")) return [this.columns.map((name) => ({ name })), []];
    if (sql.includes("admin_audit_logs")) return [this.edited.map((id) => ({ id: String(id) })), []];
    if (sql.startsWith("SELECT id, name")) return [Object.entries(this.products).map(([id, name]) => ({ id: Number(id), name })), []];
    if (sql.startsWith("INSERT IGNORE INTO product_specs_backup")) { this.backups.push(values[0]); return [{}, []]; }
    if (sql.startsWith("UPDATE products")) { if (this.failUpdate) throw Object.assign(new Error("x"), { code: "ER_FAKE" }); this.updates.set(values.at(-1), values); return [{}, []]; }
    if (sql.startsWith("INSERT IGNORE INTO admin_schema_migrations")) { this.log.push("VERSION"); this.versions.add(values[0]); return [{}, []]; }
    throw new Error(`Unexpected: ${sql}`);
  }
}

test("only unedited products whose name still matches are updated, after a backup", async () => {
  const connection = new FakeConnection({ products: { 1: "Pin  A", 2: "Tên đã đổi", 3: "Pin C" }, edited: [3] });
  const result = await applySpecsMigration(connection, [entry(1, "Pin A"), entry(2, "Pin B"), entry(3, "Pin C"), entry(4, "Đã xóa"), entry(5, "Chưa rõ", { status: "unverified" })]);
  assert.deepEqual(result, { status: "applied", updated: 1, nameChanged: [2, 4], editedInAdmin: [3] });
  assert.deepEqual([...connection.updates.keys()], [1]);
  assert.deepEqual(connection.backups, [1]);
  assert.deepEqual(connection.log.slice(-3), ["BEGIN", "VERSION", "COMMIT"]);
});

test("a second run changes nothing and an interrupted schema step can be repeated", async () => {
  const done = new FakeConnection({ versions: ["003_page_layouts", SPECS_MIGRATION_VERSION], products: { 1: "A" } });
  assert.deepEqual(await applySpecsMigration(done, [entry(1, "A")]), { status: "already_applied" });
  assert.deepEqual(done.log, []);
  const partial = new FakeConnection({ products: { 1: "A" }, columns: ["id", "name", "specs_source_url"] });
  await applySpecsMigration(partial, [entry(1, "A")]);
  assert.equal(partial.log.filter((sql) => sql.startsWith("ALTER TABLE")).length, 1);
});

test("a failure rolls everything back and the version is not recorded", async () => {
  const connection = new FakeConnection({ products: { 1: "A" }, failUpdate: true });
  await assert.rejects(applySpecsMigration(connection, [entry(1, "A")]), { code: "ER_FAKE" });
  assert.equal(connection.log.at(-1), "ROLLBACK");
  assert.ok(!connection.versions.has(SPECS_MIGRATION_VERSION));
  await assert.rejects(applySpecsMigration(new FakeConnection({ versions: [] }), []), (error) => error instanceof SpecsMigrationRefusal && error.code === "PREREQUISITE_MISSING");
});

test("the data file is complete, consistent and fits the admin limits", () => {
  const entries = JSON.parse(readFileSync(new URL("../data/product-specs.json", import.meta.url), "utf8"));
  assert.equal(entries.length, 157);
  assert.equal(new Set(entries.map((item) => item.id)).size, 157);
  for (const item of entries) {
    if (item.status !== "verified") {
      assert.deepEqual([item.specifications, item.description], [[], null], `product ${item.id}`);
      assert.ok(item.note, `product ${item.id} needs a reason`);
      continue;
    }
    assert.match(item.sourceUrl, /^https:\/\/\S{1,503}$/);
    assert.ok(item.specifications.length > 0 && item.description);
    assert.equal(new Set(item.specifications.map((spec) => spec.label)).size, item.specifications.length, `product ${item.id} repeats a label`);
    for (const spec of item.specifications) {
      assert.ok(spec.label && spec.label.length <= 120 && spec.value && spec.value.length <= 500);
      assert.ok(!/[–—]/.test(spec.value), `product ${item.id}: ${spec.value}`);
    }
  }
});
