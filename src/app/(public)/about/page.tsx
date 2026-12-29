import { PageSections } from "@/components/page-sections/page-sections";
import { getPageLayout } from "@/lib/page-builder/repository";
import { layoutPageMetadata } from "@/lib/seo/pages";

export const metadata = layoutPageMetadata("about");

export default async function AboutPage() {
  return <PageSections page="about" document={await getPageLayout("about")} />;
}
