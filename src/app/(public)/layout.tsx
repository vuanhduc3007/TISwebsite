import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { buildThemeCss } from "@/lib/page-builder/schema";
import { getGlobalLayout, isLayoutPreviewActive } from "@/lib/page-builder/repository";
import { organizationNode, websiteNode } from "@/lib/seo/json-ld";
import { absoluteUrl } from "@/lib/seo/urls";
import { getCompanyInfo } from "@/lib/site-content-repository";

export default async function PublicLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [theme, preview, company] = await Promise.all([getGlobalLayout("theme"), isLayoutPreviewActive(), getCompanyInfo()]);
  return (
    <>
      {/* Only sanitized hex colours and enumerated sizes reach this CSS. */}
      <style>{buildThemeCss(theme.data)}</style>
      {/* Other pages refer to the organisation by @id, so it is on every page. */}
      <JsonLd nodes={[organizationNode(company, absoluteUrl), websiteNode(absoluteUrl)]} />
      {preview ? (
        <div className="ps-preview-bar" role="status">
          <span>Đang xem bản nháp. Khách truy cập chưa thấy các thay đổi này.</span>
          <Link href="/admin/pages">Quay lại trình chỉnh sửa</Link>
          <a href="/admin/pages/preview/exit">Thoát xem trước</a>
        </div>
      ) : null}
      <SiteHeader />
      {children}
      <SiteFooter />
    </>
  );
}
