import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { IconPhone } from "@tabler/icons-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { ProductCard } from "@/components/product-card";
import { telHref } from "@/lib/company-settings-contract";
import type { Product } from "@/lib/products-contract";
import { getProductBySlug, getRelatedProducts } from "@/lib/products-repository";
import { productNode } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { PAGE_SEO } from "@/lib/seo/pages";
import { absoluteUrl, categoryPath } from "@/lib/seo/urls";
import { getCompanyInfo } from "@/lib/site-content-repository";

type ProductPageProps = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

function describe(product: Product) {
  if (product.description[0]) return product.description[0];
  const kind = product.category.name.toLocaleLowerCase("vi");
  return `${product.title} thuộc nhóm ${kind}${product.brand ? ` của ${product.brand}` : ""}, do Công ty TIS cung cấp. Liên hệ để nhận datasheet và báo giá.`;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const product = await getProductBySlug((await params).slug);
  if (!product) return { title: "Không tìm thấy sản phẩm", robots: { index: false } };
  return pageMetadata({
    title: product.title, path: product.path,
    // Several inverters share one description; the name keeps each snippet unique.
    description: product.description[0] ? `${product.title}: ${product.description[0]}` : describe(product),
    image: { url: product.image, alt: product.imageAlt }
  });
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();
  if (`/products/${slug}` !== product.path) permanentRedirect(product.path);

  const [related, company] = await Promise.all([getRelatedProducts(product), getCompanyInfo()]);
  const categoryCrumb = product.category.slug ? [{ label: product.category.name, path: categoryPath(product.category.slug) }] : [];
  const paragraphs = product.description.length ? product.description : [describe(product)];

  return (
    <main id="content">
      <JsonLd nodes={productNode({ ...product, categoryName: product.category.name, description: describe(product) }, absoluteUrl)} />
      <div className="site-shell pb-14 pt-6 md:pt-8">
        <Breadcrumbs items={[PAGE_SEO.products.crumb, ...categoryCrumb, { label: product.title, path: product.path }]} />
        <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-14">
          <div className="relative aspect-[4/3] rounded-[var(--radius-card)] border border-[var(--line)] bg-white lg:sticky lg:top-28 lg:self-start">
            <Image src={product.image} alt={product.imageAlt} fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-contain p-6" />
          </div>
          <div>
            {product.brand ? <p className="font-semibold text-[var(--ink-muted)]">{product.brand}</p> : null}
            <h1 className="mt-1 text-[clamp(1.75rem,3vw,2.5rem)]">{product.title}</h1>
            <p className="mt-4 text-2xl font-extrabold tabular-nums text-[var(--accent)]">{product.price === "Liên hệ" ? "Liên hệ để nhận giá" : product.price}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link className="button-primary" href={`/contact?san-pham=${product.path.replace("/products/", "")}`}>Yêu cầu báo giá</Link>
              <a className="button-secondary tabular-nums" href={telHref(company.hotline)}><IconPhone size={19} stroke={2} aria-hidden="true" />{company.hotline}</a>
            </div>
            <div className="mt-8 grid max-w-[65ch] gap-4 text-[var(--ink-muted)]">
              {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            </div>

            <section className="mt-10" aria-labelledby="specifications">
              <h2 id="specifications" className="text-2xl">Thông số kỹ thuật</h2>
              {product.specifications.length ? (
                <>
                  <dl className="mt-4 overflow-hidden rounded-[var(--radius-card)]">
                    {product.specifications.map((item) => (
                      <div className="grid gap-x-4 px-4 py-3 odd:bg-[var(--surface-muted)] sm:grid-cols-[2fr_3fr]" key={item.label}>
                        <dt className="text-[var(--ink-muted)]">{item.label}</dt>
                        <dd className="font-semibold">{item.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="mt-3 text-sm text-[var(--ink-muted)]">
                    Đối chiếu theo {product.sourceUrl
                      ? <a className="text-[var(--accent)] underline underline-offset-4" href={product.sourceUrl} rel="noopener">tài liệu của nhà sản xuất</a>
                      : "tài liệu của nhà sản xuất"}. Khi đặt hàng, thông số theo tem trên máy là căn cứ cuối cùng.
                  </p>
                </>
              ) : (
                <p className="mt-3 text-[var(--ink-muted)]">Gửi yêu cầu báo giá để nhận datasheet đúng mã sản phẩm. TIS chỉ đăng thông số đã đối chiếu với tài liệu của nhà sản xuất.</p>
              )}
            </section>
          </div>
        </div>
      </div>

      {related.length ? (
        <section className="ps-section" data-tone="muted" aria-labelledby="related-products">
          <div className="site-shell">
            <h2 id="related-products" className="mb-6">Sản phẩm cùng nhóm</h2>
            <div className="grid grid-cols-2 gap-3 md:gap-5 lg:grid-cols-4">{related.map((item) => <ProductCard product={item} headingLevel={3} key={item.id} />)}</div>
          </div>
        </section>
      ) : null}
    </main>
  );
}
