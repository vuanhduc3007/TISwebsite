import type { Metadata } from "next";
import { PageSections } from "@/components/page-sections/page-sections";
import { getPageLayout } from "@/lib/page-builder/repository";

export const metadata: Metadata = {
  title: "Trao đổi cùng Công ty TIS",
  description: "Trao đổi cùng Công ty TIS về công trình, thiết bị và giải pháp CNTT, cơ điện, năng lượng tái tạo."
};

export default async function ContactPage() {
  return <PageSections document={await getPageLayout("contact")} />;
}
