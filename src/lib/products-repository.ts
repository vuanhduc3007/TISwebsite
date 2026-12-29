import "server-only";

import { cache } from "react";
import type { RowDataPacket } from "mysql2";
import { DatabaseConfigurationError, getDatabasePool } from "@/lib/db";
import { toProductImageUrl } from "@/lib/product-image";
import type { Product, ProductCategory, ProductSpecification, ProductSummary } from "@/lib/products-contract";
import { idFromSlug, productPath } from "@/lib/seo/urls";
import { publicSpecSource } from "@/lib/spec-source";

type ProductRow = RowDataPacket & {
  id: number;
  slug: string;
  category_id: number | null;
  category_name: string | null;
  category_slug: string | null;
  name: string;
  price: string | null;
  price_amount: number | null;
  price_label: string | null;
  image_url: string | null;
  image_alt: string | null;
  brand: string | null;
  specifications?: unknown;
  description?: string | null;
  updated_at?: Date | string | null;
  specs_source_url?: string | null;
  specs_verified_at?: Date | string | null;
};

const SUMMARY_FIELDS = `
  p.id, p.slug, p.category_id, c.name AS category_name, c.slug AS category_slug,
  p.name, p.price, p.price_amount, p.price_label, p.image_url, p.image_alt, p.brand
`;
const DETAIL_FIELDS = `${SUMMARY_FIELDS}, p.specifications, p.description, p.updated_at`;
// Added by migration 004_verified_specs.
const VERIFIED_FIELDS = `${DETAIL_FIELDS}, p.specs_source_url, p.specs_verified_at`;

const FROM_PUBLISHED = `
  FROM products AS p
  LEFT JOIN categories AS c ON c.id = p.category_id
  WHERE p.status = 'published' AND p.deleted_at IS NULL AND (c.is_active = 1 OR c.id IS NULL)
`;

const UNKNOWN_CATEGORY: ProductCategory = { id: 0, name: "Thiết bị điện mặt trời", slug: "" };

function formatPrice(value: string | null) {
  const trimmed = value?.trim();
  if (!trimmed) return "Liên hệ";
  const numericValue = Number(trimmed.replace(/[^0-9]/g, ""));
  return Number.isSafeInteger(numericValue) && numericValue > 0
    ? `${new Intl.NumberFormat("vi-VN").format(numericValue)} ₫`
    : trimmed;
}

// Tạm thời ẩn giá cụ thể của các tấm pin mặt trời (chỉ hiển thị nhãn "Liên hệ")
const HIDE_SOLAR_PANEL_PRICES = true;

function isSolarPanelCategory(categoryId: number | null, categoryName: string | null): boolean {
  if (categoryId === 1) return true;
  if (!categoryName) return false;
  const normalized = categoryName.toLowerCase();
  return normalized.includes("tấm pin") || normalized.includes("tam-pin");
}

function publicBrand(value: string | null) {
  const brand = value?.trim();
  return brand && !/^(dang cap nhat|đang cập nhật)$/i.test(brand) ? brand : null;
}

function mapSummary(row: ProductRow): ProductSummary {
  const title = row.name.trim();
  const brand = publicBrand(row.brand);
  const hidePrice = HIDE_SOLAR_PANEL_PRICES && isSolarPanelCategory(row.category_id, row.category_name);
  const price = row.price_amount !== null
    ? formatPrice(String(row.price_amount))
    : row.price_label?.trim() || formatPrice(row.price);
  return {
    id: row.id,
    path: productPath({ id: row.id, slug: row.slug, title }),
    title,
    image: toProductImageUrl(row.image_url),
    imageAlt: row.image_alt?.trim() || title,
    category: row.category_id && row.category_name
      ? { id: row.category_id, name: row.category_name.trim(), slug: row.category_slug ?? "" }
      : UNKNOWN_CATEGORY,
    brand,
    price: hidePrice ? "Liên hệ" : price
  };
}

function parseSpecifications(value: unknown): ProductSpecification[] {
  let parsed = value;
  if (typeof value === "string") {
    try { parsed = JSON.parse(value); } catch { return []; }
  }
  if (!Array.isArray(parsed)) return [];
  return parsed
    .filter((item) => item && typeof item.label === "string" && typeof item.value === "string")
    .map((item) => ({ label: item.label.trim(), value: item.value.trim() }))
    .filter((item) => item.label && item.value);
}

function toIso(value: Date | string | null | undefined) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function mapDetail(row: ProductRow): Product {
  const summary = mapSummary(row);
  // The seeded descriptions and specifications were guessed from product
  // names. They stay hidden until somebody has compared them to a datasheet.
  const verified = Boolean(row.specs_verified_at);
  const amount = Number(row.price_amount);
  return {
    ...summary,
    priceAmount: summary.price !== "Liên hệ" && Number.isSafeInteger(amount) && amount > 0 ? amount : null,
    verified,
    description: verified ? row.description?.split(/\n\s*\n/).map((item) => item.trim()).filter(Boolean) ?? [] : [],
    specifications: verified ? parseSpecifications(row.specifications) : [],
    sourceUrl: verified ? publicSpecSource(row.specs_source_url) : null,
    updatedAt: toIso(row.updated_at)
  };
}

function isMissingColumn(error: unknown) {
  return typeof error === "object" && error !== null && (error as { code?: unknown }).code === "ER_BAD_FIELD_ERROR";
}

async function queryDetail(where: string, values: Array<string | number>) {
  const run = async (fields: string) => {
    const [rows] = await getDatabasePool().query<ProductRow[]>(`SELECT ${fields} ${FROM_PUBLISHED} AND ${where} LIMIT 1`, values);
    return rows[0] ? mapDetail(rows[0]) : null;
  };
  try {
    return await run(VERIFIED_FIELDS);
  } catch (error) {
    if (!isMissingColumn(error)) throw error;
    return run(DETAIL_FIELDS);
  }
}

export const getProductSummaries = cache(async (): Promise<ProductSummary[]> => {
  const [rows] = await getDatabasePool().query<ProductRow[]>(`SELECT ${SUMMARY_FIELDS} ${FROM_PUBLISHED} ORDER BY p.sort_order ASC, p.id ASC`);
  return rows.map(mapSummary);
});

/**
 * Finds a product by its stored slug, or by the id that ends a generated one.
 * The caller compares `product.path` with the requested address and redirects,
 * so every older address keeps working and only one is indexed.
 */
export const getProductBySlug = cache(async (slug: string): Promise<Product | null> => {
  const exact = await queryDetail("p.slug = ?", [slug]);
  if (exact) return exact;
  const id = idFromSlug(slug);
  if (id === null) return null;
  const byId = await queryDetail("p.id = ?", [id]);
  // Accept a changed name, but not an unrelated word followed by a number.
  return byId && sharesFirstWord(slug, byId.path) ? byId : null;
});

function sharesFirstWord(slug: string, path: string) {
  const first = (value: string) => value.split("-")[0];
  return first(slug) === first(path.replace("/products/", ""));
}

export async function getRelatedProducts(product: ProductSummary, limit = 4) {
  const others = (await getProductSummaries()).filter((item) => item.id !== product.id && item.category.id === product.category.id);
  const sameBrand = others.filter((item) => product.brand && item.brand === product.brand);
  return [...sameBrand, ...others.filter((item) => !sameBrand.includes(item))].slice(0, limit);
}

export type CategorySummary = ProductCategory & { productCount: number };

export const getProductCategories = cache(async (): Promise<CategorySummary[]> => {
  const [products, [rows]] = await Promise.all([
    getProductSummaries(),
    getDatabasePool().query<RowDataPacket[]>(`SELECT id, name, slug FROM categories WHERE is_active = 1 ORDER BY sort_order ASC, id ASC`)
  ]);
  return rows
    .map((row) => ({
      id: Number(row.id), name: String(row.name).trim(), slug: String(row.slug ?? ""),
      productCount: products.filter((product) => product.category.id === Number(row.id)).length
    }))
    .filter((category) => category.slug && category.productCount > 0);
});

export async function getProductSitemapEntries() {
  const [rows] = await getDatabasePool().query<ProductRow[]>(`SELECT ${SUMMARY_FIELDS}, p.updated_at ${FROM_PUBLISHED} ORDER BY p.id ASC`);
  return rows.map((row) => ({ path: mapSummary(row).path, updatedAt: toIso(row.updated_at) }));
}

export function getProductRepositoryErrorMessage(error: unknown) {
  // Visitors get a way forward; the technical reason belongs in the log.
  console.error("[products] database read failed", { code: (error as { code?: unknown })?.code ?? (error as Error)?.name });
  return error instanceof DatabaseConfigurationError
    ? "Danh mục sản phẩm chưa sẵn sàng. Vui lòng gọi hotline để được báo giá."
    : "Danh mục sản phẩm đang tạm gián đoạn. Vui lòng thử lại sau ít phút hoặc gọi hotline.";
}
