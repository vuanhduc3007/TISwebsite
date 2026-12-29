import Image from "next/image";
import Link from "next/link";
import { IconPhone } from "@tabler/icons-react";
import { MobileMenu } from "@/components/mobile-menu";
import { NavLinks, type NavItem } from "@/components/nav-links";
import { ThemeToggle } from "@/components/theme-toggle";
import { telHref } from "@/lib/company-settings-contract";
import { getGlobalLayout } from "@/lib/page-builder/repository";
import { getCompanyInfo } from "@/lib/site-content-repository";

export async function SiteHeader() {
  const [company, header] = await Promise.all([getCompanyInfo(), getGlobalLayout("header")]);
  const data = header.data;
  const navigation = (Array.isArray(data.nav) ? data.nav as Array<NavItem & { hidden: boolean }> : [])
    .filter((item) => !item.hidden)
    .map(({ label, href }) => ({ label, href }));
  const logo = typeof data.logo === "string" && data.logo ? data.logo : "/brand/tis-logo-v2.png";
  const logoAlt = typeof data.logoAlt === "string" && data.logoAlt ? data.logoAlt : "TIS";
  const ctaHref = typeof data.ctaHref === "string" ? data.ctaHref : "";
  const ctaLabel = typeof data.ctaLabel === "string" ? data.ctaLabel : "";
  const showCta = data.showCta === true && ctaHref && ctaLabel;
  return (
    <>
      <a className="skip-link" href="#content">Đến nội dung chính</a>
      <header className="site-header">
        <div className="site-shell flex h-[72px] items-center justify-between gap-6">
          <Link className="flex-none" href="/" aria-label={`${logoAlt}, về trang chủ`}>
            <Image src={logo} alt={logoAlt} width={112} height={60} className="brand-logo h-14 w-auto object-contain" priority unoptimized={logo.endsWith(".svg")} />
          </Link>

          <nav className="hidden items-center gap-7 lg:flex xl:gap-9" aria-label="Điều hướng chính">
            <NavLinks items={navigation} className="nav-link" />
          </nav>

          <div className="flex items-center gap-2 lg:gap-3">
            {data.showHotline ? (
              <a href={telHref(company.hotline)} className="hidden min-h-11 items-center gap-2 whitespace-nowrap font-bold tabular-nums text-[var(--accent)] sm:flex" aria-label={`Gọi hotline ${company.hotline}`}>
                <IconPhone size={19} stroke={2} aria-hidden="true" />{company.hotline}
              </a>
            ) : null}
            {data.showThemeToggle ? <ThemeToggle /> : null}
            {showCta ? <Link className="button-primary button-small !hidden lg:!inline-flex" href={ctaHref}>{ctaLabel}</Link> : null}
            <div className="lg:hidden">
              <MobileMenu>
                <nav aria-label="Điều hướng di động">
                  <NavLinks items={navigation} />
                  <NavLinks items={[{ label: "Liên hệ", href: "/contact" }]} />
                </nav>
              </MobileMenu>
            </div>
          </div>
        </div>
      </header>
      <div className="action-bar">
        <a className="button-secondary button-small" href={telHref(company.hotline)}><IconPhone size={18} stroke={2} aria-hidden="true" />Gọi ngay</a>
        <Link className="button-primary button-small" href="/contact">Gửi yêu cầu</Link>
      </div>
    </>
  );
}
