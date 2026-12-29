import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AboutBlueprintHero } from "@/components/about-blueprint-hero";
import { JsonLd } from "@/components/json-ld";
import { FaqList } from "@/components/page-sections/page-sections";
import { ProductCatalog } from "@/components/product-catalog";
import { CATEGORY_CONTENT } from "@/content/product-categories";
import { getCatalog } from "@/lib/product-catalog-data";
import { faqNode, itemListNode } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { PAGE_SEO } from "@/lib/seo/pages";
import { absoluteUrl, categoryPath } from "@/lib/seo/urls";

type CategoryPageProps = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

// A category added later in Admin has no written advice yet; it still gets an
// honest title and description from its own name.
function contentFor(slug: string, name: string) {
  return CATEGORY_CONTENT[slug] ?? {
    title: name, intro: `Danh sách ${name.toLocaleLowerCase("vi")} TIS cung cấp. Gửi mã bạn cần để nhận báo giá.`,
    description: `${name} do Công ty TIS cung cấp và lắp đặt. Lọc theo hãng, xem từng mã và gửi yêu cầu báo giá.`, questions: []
  };
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category } = await getCatalog((await params).slug);
  if (!category) return { title: "Không tìm thấy nhóm sản phẩm", robots: { index: false } };
  const content = contentFor(category.slug, category.name);
  return pageMetadata({ title: content.title, description: content.description, path: categoryPath(category.slug) });
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category, products } = await getCatalog((await params).slug);
  if (!category) notFound();
  const content = contentFor(category.slug, category.name);
  const path = categoryPath(category.slug);
  return (
    <main id="content">
      <JsonLd nodes={[
        itemListNode(products.map((product) => ({ label: product.title, path: product.path })), absoluteUrl),
        ...(content.questions.length ? [faqNode(content.questions)] : [])
      ]} />
      <AboutBlueprintHero
        crumbs={[PAGE_SEO.products.crumb, { label: category.name, path }]}
        titleId="category-title" eyebrow="// Danh mục sản phẩm" title={content.title} description={content.intro} signature="" metrics={[]}
      />
      <ProductCatalog products={products} />
      {content.questions.length ? (
        <section className="site-shell pb-24" aria-labelledby="category-questions">
          <div className="content-panel mx-auto max-w-4xl">
            <h2 id="category-questions">Hỏi trước khi mua</h2>
            <FaqList items={content.questions} />
          </div>
        </section>
      ) : null}
    </main>
  );
}
