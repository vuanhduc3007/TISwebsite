import Link from "next/link";
import { AboutBlueprintHero } from "@/components/about-blueprint-hero";
import { PAGE_SEO } from "@/lib/seo/pages";

export default function PublicNotFound() {
  const links = [PAGE_SEO.solar.crumb, PAGE_SEO.products.crumb, PAGE_SEO.projects.crumb, { label: "Hỗ trợ kỹ thuật", path: "/news" }];
  return (
    <main id="content">
      <AboutBlueprintHero
        titleId="not-found-title" eyebrow="// Lỗi 404" title="Không tìm thấy trang này" signature="" metrics={[]}
        description="Địa chỉ có thể đã đổi hoặc nội dung không còn được đăng. Bạn có thể xem một trong các mục dưới đây."
      />
      <nav className="site-shell section-space flex flex-wrap gap-3 pt-10" aria-label="Trang gợi ý">
        <Link className="button-primary" href="/">Về trang chủ</Link>
        {links.map((link) => <Link className="button-secondary" href={link.path} key={link.path}>{link.label}</Link>)}
      </nav>
    </main>
  );
}
