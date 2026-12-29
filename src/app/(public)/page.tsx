import { PageSections } from "@/components/page-sections/page-sections";
import { getPageLayout } from "@/lib/page-builder/repository";
import { layoutPageMetadata } from "@/lib/seo/pages";

export const metadata = layoutPageMetadata("home");

export default async function HomePage() {
  return <PageSections page="home" document={await getPageLayout("home")} />;
}
