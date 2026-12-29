import { PageSections } from "@/components/page-sections/page-sections";
import { getPageLayout } from "@/lib/page-builder/repository";
import { layoutPageMetadata } from "@/lib/seo/pages";

export const metadata = layoutPageMetadata("me");

export default async function ElectricalSolutionPage() {
  return <PageSections page="me" document={await getPageLayout("me")} />;
}
