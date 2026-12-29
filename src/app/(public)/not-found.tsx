import Link from "next/link";
import { PAGE_SEO } from "@/lib/seo/pages";

export default function PublicNotFound() {
  const links = [PAGE_SEO.solar.crumb, PAGE_SEO.products.crumb, PAGE_SEO.projects.crumb, { label: "Hỗ trợ kỹ thuật", path: "/news" }];
  return (
    <main id="content" className="site-shell py-20 md:py-28">
      <h1>Không tìm thấy trang này</h1>
      <p className="mt-4 max-w-[55ch] text-lg text-[var(--ink-muted)]">Địa chỉ có thể đã đổi hoặc nội dung không còn được đăng. Bạn có thể xem một trong các mục dưới đây.</p>
      <ul className="mt-6">{links.map((link) => <li key={link.path}><Link className="text-link" href={link.path}>{link.label}</Link></li>)}</ul>
      <Link className="button-primary mt-6" href="/">Về trang chủ</Link>
    </main>
  );
}
