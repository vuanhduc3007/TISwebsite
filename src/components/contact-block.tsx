import type { ReactNode } from "react";
import { ContactForm } from "@/components/contact-form";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { telHref, type CompanyInfo } from "@/lib/company-settings-contract";
import type { Crumb } from "@/lib/seo/json-ld";

type ContactBlockProps = {
  id: string;
  crumbs?: readonly Crumb[];
  company: CompanyInfo;
  eyebrow: string;
  title: string;
  description: string;
  headingLevel: 1 | 2;
  showLegalName: boolean;
  formEyebrow: string;
  formTitle: string;
  formDescription: string;
  prefill?: string;
};

function mapsUrl(address: string) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm font-semibold text-[var(--ink-muted)]">{label}</dt>
      <dd className="mt-0.5">{children}</dd>
    </div>
  );
}

export function ContactBlock({ id, crumbs, company, eyebrow, title, description, headingLevel, showLegalName, formEyebrow, formTitle, formDescription, prefill }: ContactBlockProps) {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  const FormHeading = headingLevel === 1 ? "h2" : "h3";
  const link = "text-[var(--accent)] underline underline-offset-4";
  return (
    <section id={id} className="site-shell pb-16 pt-6 md:pb-24 md:pt-8" data-section-type="contactForm">
      {crumbs?.length ? <Breadcrumbs items={crumbs} /> : null}
      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
        <div>
          {eyebrow ? <p className="eyebrow mb-2">{eyebrow}</p> : null}
          <Heading>{title}</Heading>
          {description ? <p className="mt-4 max-w-[50ch] text-lg text-[var(--ink-muted)]">{description}</p> : null}
          <a className="mt-6 inline-block text-3xl font-extrabold tabular-nums text-[var(--accent)] md:text-4xl" href={telHref(company.hotline)}>
            {company.hotline}
          </a>
          <dl className="mt-8 grid gap-5">
            <Detail label="Email"><a className={`${link} break-all`} href={`mailto:${company.email}`}>{company.email}</a></Detail>
            <Detail label={company.hq.label}>{company.hq.address}. <a className={link} href={mapsUrl(company.hq.address)} rel="noopener">Chỉ đường</a></Detail>
            <Detail label={company.office.label}>{company.office.address}. <a className={link} href={mapsUrl(company.office.address)} rel="noopener">Chỉ đường</a></Detail>
            {showLegalName ? <Detail label="Đơn vị">{company.legalNameVN}, mã số thuế {company.taxCode}</Detail> : null}
          </dl>
        </div>
        <div className="panel h-fit">
          {formEyebrow ? <p className="eyebrow mb-1">{formEyebrow}</p> : null}
          {formTitle ? <FormHeading className="text-2xl">{formTitle}</FormHeading> : null}
          {formDescription ? <p className="mt-2 text-[var(--ink-muted)]">{formDescription}</p> : null}
          <ContactForm prefill={prefill} hotline={company.hotline} />
        </div>
      </div>
    </section>
  );
}
