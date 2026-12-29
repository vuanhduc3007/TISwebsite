import Image from "next/image";
import Link from "next/link";
import { getCompanyInfo } from "@/lib/site-content-repository";
import { telHref } from "@/lib/company-settings-contract";
import { getGlobalLayout } from "@/lib/page-builder/repository";

function text(value: unknown) {
  return typeof value === "string" ? value : "";
}

export async function SiteFooter() {
  const [company, footer, header] = await Promise.all([getCompanyInfo(), getGlobalLayout("footer"), getGlobalLayout("header")]);
  const data = footer.data;
  const logo = text(header.data.logo) || "/brand/tis-logo-v2.png";
  const logoAlt = text(header.data.logoAlt) || "TIS";
  // The URL is validated against the two Google Maps embed origins that the
  // CSP frame-src allows (see isSafeMapUrl in the page-builder schema).
  const mapUrl = data.showMap ? text(data.mapUrl) : "";
  const copyright = text(data.copyright).replaceAll("{year}", String(new Date().getFullYear()));
  return (
    <footer className="site-footer border-t border-[var(--line)] flex flex-col justify-center py-12">
      <div className={`site-shell grid gap-8 md:items-start ${mapUrl ? "md:grid-cols-[1.35fr_.65fr]" : ""}`}>
        <div>
          <Link className="brand" href="/" aria-label={`${logoAlt} - Trang chủ`}>
            <Image src={logo} alt={logoAlt} width={140} height={76} className="w-auto h-16 object-contain" unoptimized={logo.endsWith(".svg")} />
          </Link>
          <p className="mt-4 max-w-md text-base leading-6 text-[var(--ink-muted)] whitespace-pre-line">
            {text(data.description) || company.legalNameVN}
          </p>
          {data.showAddress || data.showContacts ? (
            <div className="mt-3 grid gap-1 text-base text-[var(--ink-muted)]">
              {data.showAddress ? <p>{company.hq.address}</p> : null}
              {data.showContacts ? (
                <p>
                  <a href={telHref(company.hotline)} className="hover:text-[var(--accent-text)] transition-colors">{company.hotline}</a>
                  {" "}
                  <span className="mx-1 text-[var(--line)]" aria-hidden="true">|</span>
                  {" "}
                  <a href={`mailto:${company.email}`} className="hover:text-[var(--accent-text)] transition-colors">{company.email}</a>
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
        {mapUrl ? (
          <div className="w-full h-[200px] md:h-[260px] ps-radius-card overflow-hidden ring-1 ring-[var(--line)] shadow-sm hover:shadow-md transition-shadow">
            <iframe
              src={mapUrl}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Bản đồ vị trí Công ty TIS"
            ></iframe>
          </div>
        ) : null}
      </div>
      {copyright ? <div className="site-shell mt-8 text-sm text-[var(--ink-muted)]">{copyright}</div> : null}
    </footer>
  );
}
