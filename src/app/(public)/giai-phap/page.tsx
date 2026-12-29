import { PageSections } from "@/components/page-sections/page-sections";
import { getPageLayout } from "@/lib/page-builder/repository";
import { layoutPageMetadata } from "@/lib/seo/pages";

export const metadata = layoutPageMetadata("solutions");

export default async function SolutionsPage() {
  return <PageSections page="solutions" document={await getPageLayout("solutions")} />;
}
