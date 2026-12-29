import { PageSections } from "@/components/page-sections/page-sections";
import { getPageLayout } from "@/lib/page-builder/repository";
import { getProductBySlug } from "@/lib/products-repository";
import { layoutPageMetadata } from "@/lib/seo/pages";

export const metadata = layoutPageMetadata("contact");

type ContactPageProps = { searchParams: Promise<{ "san-pham"?: string | string[] }> };

// Product pages link here with ?san-pham=<slug>. Only the name of a published
// product is ever put in the form, never text taken from the address bar.
async function productRequest(slug: string | string[] | undefined) {
  if (typeof slug !== "string" || !/^[a-z0-9-]{1,200}$/.test(slug)) return undefined;
  const product = await getProductBySlug(slug).catch(() => null);
  return product ? `Tôi cần báo giá: ${product.title}` : undefined;
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const [document, contactPrefill] = await Promise.all([getPageLayout("contact"), productRequest((await searchParams)["san-pham"])]);
  return <PageSections page="contact" document={document} contactPrefill={contactPrefill} />;
}
