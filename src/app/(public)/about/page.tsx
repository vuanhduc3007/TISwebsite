import type { Metadata } from "next";
import { PageSections } from "@/components/page-sections/page-sections";
import { getPageLayout } from "@/lib/page-builder/repository";

export const metadata: Metadata = {
  title: "Giới thiệu",
  description: "Công ty TIS hoạt động từ năm 2013 trong lĩnh vực CNTT, cơ điện và năng lượng tái tạo.",
};

export default async function AboutPage() {
  return <PageSections document={await getPageLayout("about")} />;
}
