import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "@/components/theme-toggle";
import { getCompanyInfo } from "@/lib/site-content-repository";
import { telHref } from "@/lib/company-settings-contract";
import { getGlobalLayout } from "@/lib/page-builder/repository";

type NavItem = { label: string; href: string; hidden: boolean };

export async function SiteHeader() {
  const [company, header] = await Promise.all([getCompanyInfo(), getGlobalLayout("header")]);
  const data = header.data;
  const navigation = (Array.isArray(data.nav) ? data.nav as NavItem[] : []).filter((item) => !item.hidden);
  const logo = typeof data.logo === "string" && data.logo ? data.logo : "/brand/tis-logo-v2.png";
  const logoAlt = typeof data.logoAlt === "string" && data.logoAlt ? data.logoAlt : "TIS";
  const showCta = data.showCta === true && typeof data.ctaLabel === "string" && typeof data.ctaHref === "string" && data.ctaLabel && data.ctaHref;
  return (
    <header className="site-header">
      <div className="site-shell flex h-[72px] items-center justify-between gap-4">
        <Link className="brand" href="/" aria-label={`${logoAlt} - Trang chủ`}>
          <Image src={logo} alt={logoAlt} width={180} height={98} className="w-auto h-16 lg:h-20 object-contain" priority unoptimized={logo.endsWith(".svg")} />
        </Link>

        <nav className="hidden items-center gap-10 lg:flex" aria-label="Điều hướng chính">
          {navigation.map((item, index) => (
            <Link className="nav-link font-medium hover:text-[var(--accent)] transition-colors" href={item.href} key={index}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          {data.showHotline ? <a href={telHref(company.hotline)} className="nav-link text-[var(--accent)] font-bold">{company.hotline}</a> : null}
          {data.showThemeToggle ? <ThemeToggle /> : null}
          {showCta ? (
            <Link className="button-primary button-small" href={String(data.ctaHref)}>
              {String(data.ctaLabel)}
            </Link>
          ) : null}
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          {data.showThemeToggle ? <ThemeToggle /> : null}
          <details className="mobile-menu">
            <summary>Danh mục</summary>
            <nav aria-label="Điều hướng di động">
              {navigation.map((item, index) => (
                <Link href={item.href} key={index}>
                  {item.label}
                </Link>
              ))}
              {data.showHotline ? <a href={telHref(company.hotline)}>{company.hotline}</a> : null}
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
