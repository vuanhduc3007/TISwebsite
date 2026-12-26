import assert from "node:assert/strict";
import { test } from "node:test";
import {
  accentOnDark,
  contrastRatio,
  buildThemeCss,
  isSafeHref,
  isSafeImageUrl,
  isSafeMapUrl,
  LAYOUT_KEYS,
  LayoutValidationError,
  MAX_SECTIONS,
  parseStoredLayout,
  sanitizeLayoutDocument,
  sanitizePageDocument,
  SECTION_SPECS,
  SECTION_TYPES,
  serializeLayoutDocument
} from "../src/lib/page-builder/schema.ts";
import { defaultLayoutDocument, sectionTemplate } from "../src/lib/page-builder/defaults.ts";
import { applyLayoutMigration, LAYOUT_MIGRATION_STATEMENTS, LayoutMigrationRefusal } from "../src/lib/admin/layout-migration.ts";

const rejects = (fn, pattern) => assert.throws(fn, (error) => error instanceof LayoutValidationError && (!pattern || pattern.test(error.message)));

test("every built-in layout passes validation unchanged and survives storage", () => {
  for (const key of LAYOUT_KEYS) {
    const document = defaultLayoutDocument(key);
    assert.deepEqual(sanitizeLayoutDocument(key, document), document, key);
    assert.deepEqual(parseStoredLayout(key, serializeLayoutDocument(document)), document, key);
    assert.deepEqual(parseStoredLayout(key, JSON.parse(serializeLayoutDocument(document))), document, key);
  }
});

test("every library template is valid on every page", () => {
  for (const type of SECTION_TYPES) {
    const section = sectionTemplate(type, "new-block");
    if (SECTION_SPECS[type].locked) {
      assert.equal(section, null);
      continue;
    }
    for (const page of ["home", "about", "products", "projects", "contact"]) {
      const document = defaultLayoutDocument(page);
      document.sections.push(section);
      assert.doesNotThrow(() => sanitizePageDocument(page, document), `${type} on ${page}`);
    }
  }
});

test("links reject script, protocol-relative and credential URLs", () => {
  for (const href of ["/", "/contact", "/products?x=1#a", "#contact", "https://example.com/a", "tel:0988761315", "mailto:a@b.vn"]) assert.ok(isSafeHref(href), href);
  for (const href of ["javascript:alert(1)", "//evil.example", "http://example.com", "https://user:pass@example.com", "data:text/html,x", "/a b", "/a\\b", "vbscript:x"]) assert.ok(!isSafeHref(href), href);
  const document = defaultLayoutDocument("home");
  document.sections[0].data.primaryHref = "javascript:alert(1)";
  rejects(() => sanitizePageDocument("home", document), /liên kết/);
});

test("images are limited to site files and Cloudinary uploads", () => {
  for (const src of ["/images/projects/hero_main.jpg", "/brand/tis-logo-v2.png", "/images/admin-uploads/pages/1-abc.webp", "https://res.cloudinary.com/demo/image/upload/v1/tiscms/pages/1.jpg"]) assert.ok(isSafeImageUrl(src), src);
  for (const src of ["https://evil.example/a.jpg", "/images/../../etc/passwd.png", "javascript:alert(1)", "/uploads/a.jpg", "https://res.cloudinary.com/demo/raw/upload/x.jpg", "/images/a.gif"]) assert.ok(!isSafeImageUrl(src), src);
});

test("map embeds are limited to the Google Maps origins allowed by CSP", () => {
  assert.ok(isSafeMapUrl("https://www.google.com/maps/embed?pb=!1m18"));
  assert.ok(isSafeMapUrl("https://maps.google.com/maps?q=Ha%20Noi&output=embed"));
  for (const url of ["https://www.google.com/search?q=x", "https://evil.example/maps/embed", "http://maps.google.com/maps", "javascript:alert(1)"]) assert.ok(!isSafeMapUrl(url), url);
});

test("unknown types, duplicate ids, bad variants and unknown fields are rejected or dropped", () => {
  const document = defaultLayoutDocument("home");
  rejects(() => sanitizePageDocument("home", { sections: [{ ...document.sections[0], type: "script" }] }), /loại khối/);
  rejects(() => sanitizePageDocument("home", { sections: [document.sections[0], document.sections[0]] }), /trùng/);
  rejects(() => sanitizePageDocument("home", { sections: [{ ...document.sections[0], variant: "nope" }] }), /Kiểu trình bày/);
  rejects(() => sanitizePageDocument("home", { sections: [{ ...document.sections[0], id: "Bad Id" }] }), /mã khối/);
  rejects(() => sanitizePageDocument("home", { sections: Array.from({ length: MAX_SECTIONS + 1 }, (_, index) => ({ ...document.sections[1], id: `s-${index}` })) }), /tối đa/);
  const extra = sanitizePageDocument("home", { sections: [{ ...document.sections[0], data: { ...document.sections[0].data, html: "<script>x</script>" }, onclick: "x" }] });
  assert.equal("html" in extra.sections[0].data, false);
  assert.equal("onclick" in extra.sections[0], false);
});

test("data-driven blocks are required on their page and cannot be hidden or added elsewhere", () => {
  const products = defaultLayoutDocument("products");
  rejects(() => sanitizePageDocument("products", { sections: products.sections.filter((section) => section.type !== "productCatalog") }), /đúng một khối/);
  const hidden = sanitizePageDocument("products", { sections: products.sections.map((section) => ({ ...section, hidden: true })) });
  assert.equal(hidden.sections.find((section) => section.type === "productCatalog").hidden, false);
  const home = defaultLayoutDocument("home");
  rejects(() => sanitizePageDocument("home", { sections: [...home.sections, products.sections[1]] }), /loại khối/);
});

test("text is length-limited and control characters are removed", () => {
  const document = defaultLayoutDocument("home");
  document.sections[0].data.title = "x".repeat(141);
  rejects(() => sanitizePageDocument("home", document), /tối đa 140/);
  document.sections[0].data.title = "  Xin\u0000 chào\n thế giới  ";
  assert.equal(sanitizePageDocument("home", document).sections[0].data.title, "Xin chào thế giới");
});

test("header and footer enforce their dependent fields", () => {
  const header = defaultLayoutDocument("header");
  header.data.ctaLabel = "";
  rejects(() => sanitizeLayoutDocument("header", header), /nút liên hệ/);
  const footer = defaultLayoutDocument("footer");
  footer.data.mapUrl = "";
  rejects(() => sanitizeLayoutDocument("footer", footer), /bản đồ/);
  footer.data.showMap = false;
  assert.doesNotThrow(() => sanitizeLayoutDocument("footer", footer));
});

test("theme CSS contains only validated colours and picks a readable button text colour", () => {
  const yellow = buildThemeCss({ accent: "#fdc800", radius: "normal" });
  assert.match(yellow, /--on-accent:#111111/);
  const blue = buildThemeCss({ accent: "#1d4ed8", radius: "rounded" });
  assert.match(blue, /--on-accent:#ffffff/);
  assert.match(blue, /--radius-button:999px/);
  const hostile = buildThemeCss({ accent: "red;}body{display:none", radius: "x;}" });
  assert.ok(!hostile.includes("display:none"));
  assert.match(hostile, /--accent:#fdc800/);
  rejects(() => sanitizeLayoutDocument("theme", { data: { accent: "red", radius: "normal" } }), /#RRGGBB/);
});

test("accent text stays readable on dark surfaces", () => {
  assert.equal(accentOnDark("#fdc800"), "#fdc800");
  for (const accent of ["#1d4ed8", "#2563eb", "#0f766e", "#111827", "#b91c1c"]) {
    const onDark = accentOnDark(accent);
    assert.ok(contrastRatio(onDark, "#0b1220") >= 4.5, `${accent} -> ${onDark}`);
  }
  const blue = buildThemeCss({ accent: "#1d4ed8", radius: "normal" });
  assert.match(blue, /--button:#1d4ed8/);
  assert.match(blue, new RegExp(`html\\[data-theme="dark"\\]\\{[^}]*--accent:${accentOnDark("#1d4ed8")}`));
});

class FakeConnection {
  constructor(versions) {
    this.versions = new Set(versions);
    this.statements = [];
  }
  async query(sql) {
    this.statements.push(sql);
    return [[], []];
  }
  async execute(sql, values = []) {
    this.statements.push(sql);
    if (sql.includes("FROM admin_schema_migrations")) return [[{ count: this.versions.has(values[0]) ? 1 : 0 }], []];
    if (sql.startsWith("INSERT IGNORE INTO admin_schema_migrations")) { this.versions.add(values[0]); return [{ affectedRows: 1 }, []]; }
    throw new Error(`Unexpected statement: ${sql}`);
  }
}

test("layout migration requires 002, creates both tables idempotently and records 003 last", async () => {
  await assert.rejects(applyLayoutMigration(new FakeConnection(["001_admin_cms"])), (error) => error instanceof LayoutMigrationRefusal && error.code === "PREREQUISITE_MISSING");
  const connection = new FakeConnection(["001_admin_cms", "002_admin_content"]);
  assert.deepEqual(await applyLayoutMigration(connection), { status: "applied" });
  assert.ok(LAYOUT_MIGRATION_STATEMENTS.every((statement) => statement.startsWith("CREATE TABLE IF NOT EXISTS") && connection.statements.includes(statement)));
  assert.ok(connection.statements.at(-1).startsWith("INSERT IGNORE INTO admin_schema_migrations"));
  const again = new FakeConnection(["001_admin_cms", "002_admin_content", "003_page_layouts"]);
  assert.deepEqual(await applyLayoutMigration(again), { status: "already_applied" });
  assert.ok(!again.statements.some((statement) => statement.startsWith("CREATE TABLE")));
});
