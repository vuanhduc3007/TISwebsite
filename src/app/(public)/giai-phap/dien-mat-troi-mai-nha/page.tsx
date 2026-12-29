import { PageSections } from "@/components/page-sections/page-sections";
import { getPageLayout } from "@/lib/page-builder/repository";
import { layoutPageMetadata } from "@/lib/seo/pages";

export const metadata = layoutPageMetadata("solar");

export default async function SolarSolutionPage() {
  return <PageSections page="solar" document={await getPageLayout("solar")} />;
}
