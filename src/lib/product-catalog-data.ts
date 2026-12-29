import "server-only";

import { getProductCategories, getProductSummaries } from "@/lib/products-repository";

/** Products for the full catalogue or for one category. */
export async function getCatalog(categorySlug?: string) {
  const [all, categories] = await Promise.all([getProductSummaries(), getProductCategories()]);
  const category = categorySlug ? categories.find((item) => item.slug === categorySlug) ?? null : null;
  return { category, products: category ? all.filter((product) => product.category.id === category.id) : all };
}
