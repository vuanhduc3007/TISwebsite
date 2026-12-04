import Image from "next/image";
import Link from "next/link";
import { navigation } from "@/content/site";
import { ThemeToggle } from "@/components/theme-toggle";
import { getCompanyInfo } from "@/lib/site-content-repository";
import { telHref } from "@/lib/company-settings-contract";

export async function SiteHeader() {
  const company = await getCompanyInfo();
  return (
    <header className="site-header">
      <div className="site-shell flex h-[72px] items-center justify-between gap-4">
        <Link className="brand" href="/" aria-label="TIS - Trang chủ">
          <Image src="/brand/tis-logo-v2.png" alt="TIS" width={180} height={98} className="w-auto h-16 lg:h-20 object-contain" priority />
        </Link>

        <nav className="hidden items-center gap-10 lg:flex" aria-label="Điều hướng chính">
          {navigation.map((item) => (
            <Link className="nav-link font-medium hover:text-[var(--accent)] transition-colors" href={item.href} key={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <a href={telHref(company.hotline)} className="nav-link text-[var(--accent)] font-bold">{company.hotline}</a>
          <ThemeToggle />
          <Link className="button-primary button-small" href="/contact">
            Liên hệ
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <details className="mobile-menu">
            <summary>Danh mục</summary>
            <nav aria-label="Điều hướng di động">
              {navigation.map((item) => (
                <Link href={item.href} key={item.href}>
                  {item.label}
                </Link>
              ))}
              <a href={telHref(company.hotline)}>{company.hotline}</a>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
