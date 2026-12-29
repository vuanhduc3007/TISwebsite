import type { MetadataRoute } from "next";
import { getProductCategories, getProductSitemapEntries } from "@/lib/products-repository";
import { getProjects } from "@/lib/projects-repository";
import { PAGE_SEO } from "@/lib/seo/pages";
import { absoluteUrl, categoryPath, supportPath } from "@/lib/seo/urls";
import { getPublishedSupportTopics } from "@/lib/site-content-repository";

// Read at request time: the build has no database access, and a product
// published in Admin should be listed at once.
export const dynamic = "force-dynamic";

type Entry = { path: string; updatedAt?: string | null };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Let a database failure surface as a 5xx: crawlers then keep the previous
  // sitemap, whereas a short one would look like deleted pages.
  const [categories, products, { projects, errorMessage }, topics] = await Promise.all([
    getProductCategories(), getProductSitemapEntries(), getProjects(), getPublishedSupportTopics()
  ]);
  if (errorMessage) throw new Error("SITEMAP_PROJECTS_UNAVAILABLE");
  const entries: Entry[] = [
    ...Object.values(PAGE_SEO).map((page) => ({ path: page.crumb.path })),
    { path: "/news" },
    ...topics.map((topic) => ({ path: supportPath(topic.id), updatedAt: topic.updatedAt })),
    ...categories.map((category) => ({ path: categoryPath(category.slug) })),
    ...projects.map((project) => ({ path: project.path, updatedAt: project.updatedAt })),
    ...products
  ];
  return entries.map(({ path, updatedAt }) => ({ url: absoluteUrl(path), ...(updatedAt ? { lastModified: updatedAt } : {}) }));
}
