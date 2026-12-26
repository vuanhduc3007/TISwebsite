import Link from "next/link";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { buildThemeCss } from "@/lib/page-builder/schema";
import { getGlobalLayout, isLayoutPreviewActive } from "@/lib/page-builder/repository";

export default async function PublicLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [theme, preview] = await Promise.all([getGlobalLayout("theme"), isLayoutPreviewActive()]);
  return (
    <>
      {/* Only sanitized hex colours and enumerated sizes reach this CSS. */}
      <style>{buildThemeCss(theme.data)}</style>
      {preview ? (
        <div className="ps-preview-bar" role="status">
          <span>Đang xem bản nháp — khách truy cập chưa thấy các thay đổi này.</span>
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
