import "server-only";

import type { CatalogCategory } from "@/components/product-catalog";
import { getProductCategories, getProductSummaries } from "@/lib/products-repository";
import { categoryPath } from "@/lib/seo/urls";

/** Products and category links for the full catalogue or for one category. */
export async function getCatalog(categorySlug?: string) {
  const [all, categories] = await Promise.all([getProductSummaries(), getProductCategories()]);
  const current = categorySlug ? categories.find((category) => category.slug === categorySlug) ?? null : null;
  const links: CatalogCategory[] = [
    { label: "Tất cả", path: "/products", count: all.length, current: !categorySlug },
    ...categories.map((category) => ({
      label: category.name, path: categoryPath(category.slug), count: category.productCount, current: category.slug === categorySlug
    }))
  ];
  return { category: current, links, products: current ? all.filter((product) => product.category.id === current.id) : all };
}
