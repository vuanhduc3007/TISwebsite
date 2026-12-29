import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { IconArrowLeft, IconTag } from "@tabler/icons-react";
import { JsonLd } from "@/components/json-ld";
import type { Product } from "@/lib/products-contract";
import { getProductBySlug } from "@/lib/products-repository";
import { breadcrumbNode, productNode } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { PAGE_SEO } from "@/lib/seo/pages";
import { absoluteUrl, categoryPath } from "@/lib/seo/urls";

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

  const categoryLink = product.category.slug ? categoryPath(product.category.slug) : null;
  const crumbs = [
    { label: "Trang chủ", path: "/" }, PAGE_SEO.products.crumb,
    ...(categoryLink ? [{ label: product.category.name, path: categoryLink }] : []),
    { label: product.title, path: product.path }
  ];
  const paragraphs = product.description.length ? product.description : [describe(product)];
  const categoryName = categoryLink
    ? <Link className="hover:text-[var(--accent-text)] hover:underline" href={categoryLink}>{product.category.name}</Link>
    : product.category.name;

  return (
    <main id="content" className="pb-24">
      <JsonLd nodes={[breadcrumbNode(crumbs, absoluteUrl), productNode({ ...product, categoryName: product.category.name, description: describe(product) }, absoluteUrl)]} />
      <section className="site-shell pt-10 md:pt-16">
        <Link className="inline-flex items-center gap-2 py-1 text-sm font-bold text-[var(--ink-muted)] transition hover:text-[var(--accent-text)]" href="/products">
          <IconArrowLeft size={17} width={17} height={17} stroke={1.8} aria-hidden="true" />
          Tất cả sản phẩm
        </Link>
      </section>

      <section className="site-shell pt-12 md:pt-20 lg:pt-28">
        <div className="grid items-start gap-12 lg:grid-cols-[.8fr_1.2fr] lg:gap-24">
          <div className="lg:sticky lg:top-32">
            <p className="eyebrow">{product.category.name}</p>
            <h1 className="max-w-3xl text-4xl font-bold tracking-[-0.04em] leading-[1.15] text-[var(--ink)] md:text-5xl">
              {product.title}
            </h1>
            <p className="mt-6 text-lg font-semibold text-[var(--accent-text)]">{product.price}</p>
          </div>

          <div className="flex flex-col gap-10">
            <div className="detail-hero-media min-h-[22rem] md:min-h-[30rem]">
              <Image src={product.image} alt={product.imageAlt} fill priority sizes="(min-width: 1024px) 60vw, 100vw" className="object-contain p-8 md:p-12" />
            </div>

            <div className="grid gap-6 border-y border-[var(--line)] py-6 sm:grid-cols-2">
              {product.brand ? (
                <div className="flex items-start gap-3">
                  <IconTag size={20} width={20} height={20} stroke={1.7} color="var(--accent)" aria-hidden="true" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--ink-muted)]">Thương hiệu</p>
                    <p className="mt-2 font-semibold text-[var(--ink)]">{product.brand}</p>
                  </div>
                </div>
              ) : null}
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[var(--ink-muted)]">Danh mục</p>
                <p className="mt-2 font-semibold text-[var(--ink)]">{categoryName}</p>
              </div>
            </div>

            <div className="space-y-5">
              {paragraphs.map((paragraph) => (
                <p className="text-base leading-8 text-[var(--ink-muted)]" key={paragraph}>
                  {paragraph}
                </p>
              ))}
            </div>

            <section className="mt-4" aria-labelledby="specifications">
              <h2 id="specifications" className="block-heading">Thông số kỹ thuật</h2>
              {product.specifications.length ? (
                <>
                  <dl className="grid gap-4 sm:grid-cols-2">
                    {product.specifications.map((spec) => (
                      <div key={spec.label} className="flex flex-col gap-1 rounded-xl border border-[var(--line)] bg-white/50 p-4 transition-colors hover:bg-[var(--canvas)] dark:bg-[var(--canvas)] dark:hover:bg-white/5">
                        <dt className="text-xs font-bold uppercase tracking-[0.1em] text-[var(--ink-muted)]">{spec.label}</dt>
                        <dd className="font-semibold text-[var(--ink)]">{spec.value}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="fine-print">
                    Đối chiếu theo {product.sourceUrl
                      ? <a className="text-link" href={product.sourceUrl} rel="noopener">tài liệu của nhà sản xuất</a>
                      : "tài liệu của nhà sản xuất"}. Khi đặt hàng, thông số theo tem trên máy là căn cứ cuối cùng.
                  </p>
                </>
              ) : (
                <p className="text-[var(--ink-muted)]">Gửi yêu cầu tư vấn để nhận datasheet đúng mã sản phẩm. TIS chỉ đăng thông số đã đối chiếu với tài liệu của nhà sản xuất.</p>
              )}
            </section>

            <Link className="button-primary w-fit" href={`/contact?san-pham=${product.path.replace("/products/", "")}`}>
              Tư vấn sản phẩm
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
