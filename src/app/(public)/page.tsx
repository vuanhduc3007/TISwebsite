import { PageSections } from "@/components/page-sections/page-sections";
import { getPageLayout } from "@/lib/page-builder/repository";

export default async function HomePage() {
  return <PageSections document={await getPageLayout("home")} />;
}
