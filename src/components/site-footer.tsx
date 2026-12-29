import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { telHref } from "@/lib/company-settings-contract";
import { getGlobalLayout } from "@/lib/page-builder/repository";
import { getProductCategories, type CategorySummary } from "@/lib/products-repository";
import { PAGE_SEO } from "@/lib/seo/pages";
import { categoryPath } from "@/lib/seo/urls";
import { getCompanyInfo } from "@/lib/site-content-repository";

function text(value: unknown) {
  return typeof value === "string" ? value : "";
}

function LinkColumn({ title, links }: { title: string; links: readonly { label: string; path: string }[] }) {
  return (
    <div>
      <h2 className="mb-2 text-base">{title}</h2>
      <ul>
        {links.map((link) => <li key={link.path}><Link className="footer-link" href={link.path}>{link.label}</Link></li>)}
      </ul>
    </div>
  );
}

function Contact({ label, children }: { label: string; children: ReactNode }) {
  return <p className="mt-3"><span className="block text-sm">{label}</span><span className="text-[var(--ink)]">{children}</span></p>;
}

export async function SiteFooter() {
  const [company, footer, header, categories] = await Promise.all([
    getCompanyInfo(), getGlobalLayout("footer"), getGlobalLayout("header"),
    getProductCategories().catch((): CategorySummary[] => [])
  ]);
  const data = footer.data;
  const logo = text(header.data.logo) || "/brand/tis-logo-v2.png";
  const logoAlt = text(header.data.logoAlt) || "TIS";
  // The URL is validated against the two Google Maps embed origins that the
  // CSP frame-src allows (see isSafeMapUrl in the page-builder schema).
  const mapUrl = data.showMap ? text(data.mapUrl) : "";
  const copyright = text(data.copyright).replaceAll("{year}", String(new Date().getFullYear()));
  return (
    <footer className="site-footer">
      <div className="site-shell grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.1fr_1fr]">
        <div className="text-[var(--ink-muted)] sm:col-span-2 lg:col-span-1">
          <Link className="inline-block rounded-md bg-white px-2 py-1" href="/" aria-label={`${logoAlt}, về trang chủ`}>
            <Image src={logo} alt={logoAlt} width={112} height={60} className="h-12 w-auto object-contain" unoptimized={logo.endsWith(".svg")} />
          </Link>
          <p className="mt-4 max-w-sm whitespace-pre-line">{text(data.description) || company.legalNameVN}</p>
          {data.showContacts ? (
            <>
              <Contact label="Hotline"><a className="font-bold tabular-nums hover:underline" href={telHref(company.hotline)}>{company.hotline}</a></Contact>
              <Contact label="Email"><a className="break-all hover:underline" href={`mailto:${company.email}`}>{company.email}</a></Contact>
            </>
          ) : null}
          {data.showAddress ? (
            <>
              <Contact label={company.hq.label}>{company.hq.address}</Contact>
              <Contact label={company.office.label}>{company.office.address}</Contact>
            </>
          ) : null}
        </div>
        <LinkColumn title="Giải pháp" links={(["solar", "it", "me"] as const).map((key) => PAGE_SEO[key].crumb)} />
        <LinkColumn title="Sản phẩm" links={categories.length
          ? categories.map((category) => ({ label: category.name, path: categoryPath(category.slug) }))
          : [{ label: "Thiết bị điện mặt trời", path: "/products" }]} />
        <LinkColumn title="Công ty" links={[
          PAGE_SEO.about.crumb, PAGE_SEO.projects.crumb, { label: "Hỗ trợ kỹ thuật", path: "/news" }, PAGE_SEO.contact.crumb
        ]} />
      </div>
      {mapUrl ? (
        <div className="site-shell pb-10">
          <iframe className="h-56 w-full rounded-[var(--radius-card)] border-0 md:h-64" src={mapUrl} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" title="Bản đồ vị trí Công ty TIS" />
        </div>
      ) : null}
      {copyright ? <p className="site-shell pb-8 text-sm text-[var(--ink-muted)]">{copyright}</p> : null}
    </footer>
  );
}
