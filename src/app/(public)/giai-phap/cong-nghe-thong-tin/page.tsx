import { PageSections } from "@/components/page-sections/page-sections";
import { getPageLayout } from "@/lib/page-builder/repository";
import { layoutPageMetadata } from "@/lib/seo/pages";

export const metadata = layoutPageMetadata("it");

export default async function ItSolutionPage() {
  return <PageSections page="it" document={await getPageLayout("it")} />;
}
