// Canonical public addresses. This module has no imports so it runs in the
// Node test runner, on the server and in the browser.

export const SITE_URL = "https://tissolar.vn";

export function absoluteUrl(path: string) {
  return /^https:\/\//i.test(path) ? path : new URL(path, SITE_URL).toString();
}

export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Slug cut at a word boundary, so long names do not become unreadable URLs. */
function shortSlug(value: string, max = 80) {
  const slug = slugify(value);
  if (slug.length <= max) return slug;
  const cut = slug.slice(0, max + 1);
  return cut.slice(0, cut.lastIndexOf("-") > 20 ? cut.lastIndexOf("-") : max);
}

export function idFromSlug(slug: string) {
  const match = /(?:^|-)(\d{1,9})$/.exec(slug);
  return match ? Number(match[1]) : null;
}

/**
 * Seeded products carry the placeholder slug "san-pham-<id>". Their public
 * address is derived from the name; a slug typed in the admin is kept as is.
 */
export function productPath(product: { id: number; slug: string; title: string }) {
  const slug = /^san-pham-\d+$/.test(product.slug)
    ? `${shortSlug(product.title) || "san-pham"}-${product.id}`
    : product.slug;
  return `/products/${slug}`;
}

export function projectPath(project: { id: number; name: string; client: string }) {
  return `/projects/${shortSlug(`${project.name} ${project.client}`) || "du-an"}-${project.id}`;
}

export function categoryPath(slug: string) {
  return `/products/danh-muc/${slug}`;
}

export function supportPath(id: string) {
  return `/news/${id}`;
}

/** One plain-text line for meta descriptions, cut at a word boundary. */
export function metaDescription(value: string, max = 158) {
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,.;:\s]+$/, "")}…`;
}
