import Image from "next/image";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { IconPlus } from "@tabler/icons-react";
import { AboutBlueprintHero } from "@/components/about-blueprint-hero";
import { ContactBlueprint } from "@/components/contact-blueprint";
import { ContactFieldNote } from "@/components/contact-field-note";
import { JsonLd } from "@/components/json-ld";
import { RichText } from "@/components/rich-text";
import { SectionIcon } from "@/components/page-sections/section-icon";
import { telHref, type CompanyInfo } from "@/lib/company-settings-contract";
import { PARTNER_LOGOS, type FieldValues, type PageDocument, type PageKey, type Section } from "@/lib/page-builder/schema";
import { breadcrumbNode, faqNode, serviceNode, type Crumb, type JsonLdNode } from "@/lib/seo/json-ld";
import { PAGE_SEO, pageCrumbs } from "@/lib/seo/pages";
import { absoluteUrl } from "@/lib/seo/urls";
import { getCompanyInfo } from "@/lib/site-content-repository";

// Slots render the data-driven blocks (product catalogue, project grid) that
// a page fetches itself; the layout only decides where and how they appear.
export type SectionSlots = Partial<Record<"productCatalog" | "projectsGrid", (section: Section) => ReactNode>>;

type Context = { company: CompanyInfo; first: boolean; slots: SectionSlots; crumbs: readonly Crumb[]; contactPrefill?: string };

function text(data: FieldValues, key: string) {
  const value = data[key];
  return typeof value === "string" ? value : "";
}

function items(data: FieldValues, key: string): FieldValues[] {
  const value = data[key];
  return Array.isArray(value) ? value.filter((item): item is FieldValues => Boolean(item) && typeof item === "object") : [];
}

function strings(data: FieldValues, key: string): string[] {
  const value = data[key];
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function SmartImage({ src, alt, className, sizes, priority }: { src: string; alt: string; className?: string; sizes: string; priority?: boolean }) {
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={className} unoptimized={src.endsWith(".svg")} />;
}

function Heading({ first, className, id, children }: { first: boolean; className?: string; id?: string; children: ReactNode }) {
  return first ? <h1 id={id} className={className}>{children}</h1> : <h2 id={id} className={className}>{children}</h2>;
}

// A card with a link is clickable as a whole; without one it looks the same.
function CardTitle({ card, className }: { card: FieldValues; className: string }) {
  const href = text(card, "href");
  return <h3 className={className}>{href ? <Link className="stretched-link" href={href}>{text(card, "title")}</Link> : text(card, "title")}</h3>;
}

const OFFSETS = ["none", "small", "large", "small"] as const;

const GRID_COLUMNS: Record<string, string> = {
  "2": "md:grid-cols-2",
  "3": "md:grid-cols-3",
  "4": "sm:grid-cols-2 lg:grid-cols-4"
};

// Wrapper for content blocks: colour tone and vertical rhythm come from the
// layout; components below only use theme variables so they adapt to tone.
function Band({ section, children, className = "" }: { section: Section; children: ReactNode; className?: string }) {
  return (
    <section id={section.id} className={`ps-section reveal ${className}`} data-tone={section.tone} data-spacing={section.spacing} data-section-type={section.type}>
      {section.tone === "dark" ? <div className="ps-glow" aria-hidden="true" /> : null}
      <div className="site-shell relative z-10 w-full">{children}</div>
    </section>
  );
}

function BlockHeader({ title, description, first, centered = true }: { title: string; description?: string; first: boolean; centered?: boolean }) {
  if (!title && !description) return null;
  return (
    <div className={`${centered ? "text-center mx-auto" : ""} max-w-3xl mb-10 md:mb-12`}>
      {title ? <Heading first={first} className="text-2xl md:text-3xl font-bold mb-4">{title}</Heading> : null}
      {description ? <p className="text-base text-[var(--ink-muted)] text-balance">{description}</p> : null}
    </div>
  );
}

function Buttons({ data, onImage }: { data: FieldValues; onImage: boolean }) {
  const primary = text(data, "primaryLabel") && text(data, "primaryHref");
  const secondary = text(data, "secondaryLabel") && text(data, "secondaryHref");
  if (!primary && !secondary) return null;
  return (
    <div className="pt-2 sm:pt-4 flex flex-col sm:flex-row items-start gap-4">
      {primary ? (
        <Link className="ps-button-primary inline-flex items-center justify-center font-bold transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-sm sm:text-base px-8 py-4 uppercase tracking-wider shadow-lg" href={text(data, "primaryHref")}>
          {text(data, "primaryLabel")}
        </Link>
      ) : null}
      {secondary ? (
        <Link className={`inline-flex items-center justify-center font-bold transition-all text-sm sm:text-base px-8 py-4 uppercase tracking-wider border ps-radius-button ${onImage ? "border-white/60 text-white hover:bg-white/10" : "border-[var(--line)] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"}`} href={text(data, "secondaryHref")}>
          {text(data, "secondaryLabel")}
        </Link>
      ) : null}
    </div>
  );
}

const OVERLAYS: Record<string, string> = {
  light: "bg-gradient-to-r from-[#0a111a]/45 via-[#0a111a]/15 to-transparent",
  medium: "bg-gradient-to-r from-[#0a111a]/60 via-[#0a111a]/30 to-transparent",
  strong: "bg-gradient-to-r from-[#0a111a]/85 via-[#0a111a]/60 to-[#0a111a]/30"
};

function Hero({ section, first }: { section: Section; first: boolean }) {
  const { data } = section;
  const image = text(data, "image");
  const eyebrow = text(data, "eyebrow");
  const description = text(data, "description");

  if (section.variant === "split") {
    return (
      <section id={section.id} className="ps-section" data-tone="default" data-spacing="normal" data-section-type="hero">
        <div className="site-shell grid items-center gap-10 lg:grid-cols-2">
          <div className="flex flex-col items-start gap-6 rise-in">
            {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
            <Heading first={first} className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-[1.2]">{text(data, "title")}</Heading>
            {description ? <p className="text-base sm:text-lg text-[var(--ink-muted)] leading-relaxed max-w-2xl">{description}</p> : null}
            <Buttons data={data} onImage={false} />
          </div>
          {image ? (
            <div className="relative aspect-[4/3] overflow-hidden ps-radius-card shadow-[var(--shadow)]">
              <SmartImage src={image} alt={text(data, "imageAlt")} sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" priority={first} />
            </div>
          ) : null}
        </div>
      </section>
    );
  }

  const centered = section.variant === "centered";
  return (
    <section id={section.id} className="relative min-h-[calc(100vh-72px)] flex items-center bg-[#0a111a]" data-section-type="hero">
      {image ? (
        <div className="absolute inset-0 z-0">
          <SmartImage src={image} alt={text(data, "imageAlt")} priority={first} sizes="100vw" className="object-cover object-center brightness-125 contrast-105" />
          <div className={`absolute inset-0 ${centered ? "bg-[#0a111a]/55" : OVERLAYS[text(data, "overlay")] ?? OVERLAYS.medium}`} />
        </div>
      ) : null}
      <div className="relative z-10 site-shell w-full py-24 sm:py-32 reveal">
        <div className={`max-w-3xl flex flex-col gap-6 sm:gap-8 lg:gap-9 ${centered ? "mx-auto items-center text-center" : "items-start"}`}>
          {eyebrow ? (
            <p className="inline-flex items-center px-4 py-1.5 text-xs sm:text-sm font-bold tracking-widest uppercase bg-black/40 text-[var(--accent)] border border-[var(--accent)]/40 backdrop-blur-md rounded-full shadow-sm">
              {eyebrow}
            </p>
          ) : null}
          <Heading first={first} className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-[1.25] sm:leading-[1.2] drop-shadow-sm">
            {text(data, "title")}
          </Heading>
          {description ? <p className="text-base sm:text-lg text-slate-200 font-normal leading-relaxed max-w-2xl">{description}</p> : null}
          <Buttons data={data} onImage />
        </div>
      </div>
    </section>
  );
}

function PageHeader({ section, first, crumbs }: { section: Section; first: boolean; crumbs: readonly Crumb[] }) {
  const { data } = section;
  const metrics = section.variant === "simple" ? [] : items(data, "metrics").map((metric, index) => ({
    label: text(metric, "label"),
    value: text(metric, "value"),
    detail: text(metric, "detail"),
    offset: OFFSETS[index % OFFSETS.length]
  }));
  return (
    <div id={section.id} data-section-type="pageHeader">
      <AboutBlueprintHero
        title={text(data, "title")}
        description={text(data, "description")}
        eyebrow={text(data, "eyebrow")}
        metricsIntro={text(data, "metricsIntro")}
        signature={text(data, "signature")}
        titleId={`${section.id}-title`}
        headingLevel={first ? 1 : 2}
        metrics={metrics}
        crumbs={first ? crumbs : undefined}
      />
    </div>
  );
}

function Cards({ section, first }: { section: Section; first: boolean }) {
  const { data } = section;
  const cards = items(data, "items");
  const columns = GRID_COLUMNS[text(data, "columns")] ?? GRID_COLUMNS["3"];

  if (section.variant === "numbered") {
    return (
      <Band section={section}>
        <article className="content-panel max-w-4xl mx-auto">
          {text(data, "title") ? <Heading first={first}>{text(data, "title")}</Heading> : null}
          {text(data, "description") ? <p>{text(data, "description")}</p> : null}
          <div className="mt-5 grid gap-5">
            {cards.map((card, index) => (
              <div key={index} className="border-b border-[var(--line)] pb-5 last:border-0 last:pb-0 relative pl-10">
                <div aria-hidden="true" className="absolute left-0 top-0.5 text-xl font-black text-[var(--accent)] opacity-50">{String(index + 1).padStart(2, "0")}</div>
                <div className="flex flex-wrap items-center gap-2.5 mb-2">
                  <CardTitle card={card} className="font-semibold text-lg" />
                  {text(card, "subtitle") ? <span className="text-[var(--ink-muted)] text-[0.7rem] uppercase tracking-wider px-2 py-0.5 bg-[var(--surface-muted)] border border-[var(--line)] rounded">{text(card, "subtitle")}</span> : null}
                </div>
                {text(card, "description") ? <p className="!mt-0 text-[var(--ink-muted)] leading-relaxed text-sm">{text(card, "description")}</p> : null}
              </div>
            ))}
          </div>
        </article>
      </Band>
    );
  }

  if (section.variant === "icon-grid") {
    return (
      <Band section={section}>
        <BlockHeader title={text(data, "title")} description={text(data, "description")} first={first} />
        <div className={`grid grid-cols-2 gap-5 ${columns}`}>
          {cards.map((card, index) => (
            <div key={index} className="content-panel relative text-center flex flex-col items-center">
              {text(card, "icon") ? (
                <div className="p-4 rounded-full bg-[var(--accent)]/20 text-[var(--accent)] mb-5">
                  <SectionIcon name={card.icon} size={28} />
                </div>
              ) : null}
              <CardTitle card={card} className="font-bold" />
              {text(card, "subtitle") ? <p className="!mt-2 text-[var(--ink-muted)] text-sm">{text(card, "subtitle")}</p> : null}
              {text(card, "description") ? <p className="!mt-2 text-[var(--ink-muted)] text-sm leading-relaxed">{text(card, "description")}</p> : null}
            </div>
          ))}
        </div>
      </Band>
    );
  }

  return (
    <Band section={section}>
      <BlockHeader title={text(data, "title")} description={text(data, "description")} first={first} />
      <div className={`grid gap-8 ${columns}`}>
        {cards.map((card, index) => (
          <div key={index} className="bg-[var(--surface)] p-8 ps-radius-card shadow-sm hover:shadow-[var(--shadow)] transition-shadow duration-300 border border-[var(--line)] group relative flex flex-col items-center text-center">
            {text(card, "icon") ? (
              <div className="w-14 h-14 rounded-full bg-[var(--accent)]/20 flex items-center justify-center mb-6 group-hover:bg-[var(--accent)] transition-colors duration-300">
                <SectionIcon name={card.icon} className="w-7 h-7 text-[var(--accent)] group-hover:text-[var(--on-accent,#111)] transition-colors duration-300" stroke={1.5} />
              </div>
            ) : null}
            <CardTitle card={card} className="text-xl font-bold mb-4" />
            {text(card, "subtitle") ? <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[var(--ink-muted)]">{text(card, "subtitle")}</p> : null}
            {text(card, "description") ? <p className="text-[var(--ink-muted)] leading-relaxed text-sm text-balance">{text(card, "description")}</p> : null}
          </div>
        ))}
      </div>
    </Band>
  );
}

function statColumns(count: number) {
  return count >= 4 ? "md:grid-cols-4" : count === 3 ? "md:grid-cols-3" : count === 2 ? "md:grid-cols-2" : "md:grid-cols-1";
}

function Stats({ section, first }: { section: Section; first: boolean }) {
  const { data } = section;
  const stats = items(data, "items");
  if (section.variant === "panels") {
    return (
      <Band section={section}>
        <BlockHeader title={text(data, "title")} description={text(data, "description")} first={first} centered={false} />
        <div className={`grid gap-5 text-center ${statColumns(stats.length)}`}>
          {stats.map((stat, index) => (
            <div className="content-panel" key={index}>
              <div className="text-4xl font-bold text-[var(--accent)]">{text(stat, "value")}</div>
              <div className="mt-2 font-medium">{text(stat, "label")}</div>
            </div>
          ))}
        </div>
      </Band>
    );
  }
  return (
    <Band section={section}>
      <BlockHeader title={text(data, "title")} description={text(data, "description")} first={first} />
      <div className={`grid grid-cols-2 gap-8 md:gap-12 ${statColumns(stats.length)}`}>
        {stats.map((stat, index) => (
          <div className="flex flex-col items-center text-center gap-2" key={index}>
            <span className="text-4xl md:text-5xl font-bold text-[var(--accent)]">{text(stat, "value")}</span>
            <span className="text-sm md:text-base font-medium text-[var(--ink-muted)] uppercase tracking-wider">{text(stat, "label")}</span>
          </div>
        ))}
      </div>
    </Band>
  );
}

function TextBlock({ section, first }: { section: Section; first: boolean }) {
  const { data } = section;
  const width = text(data, "width") === "wide" ? "" : "max-w-3xl";
  const centered = section.variant === "centered";
  const content = (
    <>
      {text(data, "eyebrow") ? <p className="eyebrow">{text(data, "eyebrow")}</p> : null}
      {text(data, "title") ? <Heading first={first} className="text-2xl md:text-3xl font-bold">{text(data, "title")}</Heading> : null}
      <RichText value={text(data, "body")} className="mt-4 text-[var(--ink-muted)] leading-relaxed" />
    </>
  );
  return (
    <Band section={section}>
      {section.variant === "panel"
        ? <article className={`content-panel ${width}`}>{content}</article>
        : <div className={`${width} ${centered ? "mx-auto text-center" : ""}`}>{content}</div>}
    </Band>
  );
}

function Columns({ section, first }: { section: Section; first: boolean }) {
  const { data } = section;
  const columns = items(data, "items");
  const grid = columns.length >= 4 ? "lg:grid-cols-4 md:grid-cols-2" : columns.length === 3 ? "lg:grid-cols-3" : columns.length === 2 ? "lg:grid-cols-2" : "";
  return (
    <Band section={section}>
      {text(data, "title") ? <BlockHeader title={text(data, "title")} first={first} centered={false} /> : null}
      <div className={`grid gap-5 ${grid}`}>
        {columns.map((column, index) => (
          <article className={section.variant === "panels" ? "content-panel" : ""} key={index}>
            <div className="flex items-center gap-3">
              {first && !text(data, "title") && index === 0
                ? <h1 className="text-[clamp(1.35rem,2vw,1.75rem)] font-bold">{text(column, "title")}</h1>
                : <h2 className="text-[clamp(1.35rem,2vw,1.75rem)] font-bold">{text(column, "title")}</h2>}
              <SectionIcon name={column.icon} className="h-6 w-6 text-[var(--accent)]" stroke={1.7} />
            </div>
            <RichText value={text(column, "body")} className="mt-4 leading-relaxed" />
          </article>
        ))}
      </div>
    </Band>
  );
}

function Checklist({ section, first }: { section: Section; first: boolean }) {
  const { data } = section;
  return (
    <Band section={section}>
      <div className={`content-panel max-w-4xl ${section.variant === "two-column" ? "mx-auto" : ""}`}>
        {text(data, "title") ? <Heading first={first}>{text(data, "title")}</Heading> : null}
        {text(data, "description") ? <p>{text(data, "description")}</p> : null}
        <ul className={`check-list mt-5 ${section.variant === "two-column" ? "sm:grid-cols-2" : ""}`}>
          {strings(data, "items").map((item, index) => <li key={index}>{item}</li>)}
        </ul>
      </div>
    </Band>
  );
}

function ImageText({ section, first }: { section: Section; first: boolean }) {
  const { data } = section;
  const image = text(data, "image");
  const imageLeft = section.variant === "image-left";
  return (
    <Band section={section}>
      <div className="grid items-center gap-10 lg:grid-cols-2">
        {image ? (
          <div className={`relative aspect-[4/3] overflow-hidden ps-radius-card shadow-[var(--shadow)] ${imageLeft ? "" : "lg:order-2"}`}>
            <SmartImage src={image} alt={text(data, "imageAlt")} sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
        ) : null}
        <div className="flex flex-col items-start gap-4">
          {text(data, "eyebrow") ? <p className="eyebrow">{text(data, "eyebrow")}</p> : null}
          <Heading first={first} className="text-2xl md:text-3xl font-bold">{text(data, "title")}</Heading>
          <RichText value={text(data, "body")} className="text-[var(--ink-muted)] leading-relaxed" />
          <Buttons data={data} onImage={false} />
        </div>
      </div>
    </Band>
  );
}

function Cta({ section, company }: { section: Section; company: CompanyInfo }) {
  const { data } = section;
  const hotline = data.showHotline ? company.hotline : null;
  if (section.variant === "band") {
    return (
      <section id={section.id} className="ps-section reveal" data-tone="accent" data-spacing="normal" data-section-type="cta">
        <div className="site-shell flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            {text(data, "eyebrow") ? <p className="eyebrow">{text(data, "eyebrow")}</p> : null}
            <h2 className="text-2xl md:text-3xl font-bold">{text(data, "title")}</h2>
            {text(data, "description") ? <p className="mt-3 text-[var(--ink-muted)]">{text(data, "description")}</p> : null}
          </div>
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            {hotline ? (
              <a className="text-2xl font-extrabold tracking-tight" href={telHref(hotline)} aria-label={`${text(data, "hotlineLabel") || "Hotline"} ${hotline}`}>{hotline}</a>
            ) : null}
            {text(data, "buttonLabel") && text(data, "buttonHref") ? (
              <Link className="ps-button-primary inline-flex items-center justify-center px-6 py-3 font-bold" href={text(data, "buttonHref")}>{text(data, "buttonLabel")}</Link>
            ) : null}
          </div>
        </div>
      </section>
    );
  }
  return (
    <ContactFieldNote
      id={section.id}
      label={text(data, "label")}
      eyebrow={text(data, "eyebrow")}
      title={text(data, "title")}
      description={text(data, "description")}
      image={text(data, "image")}
      hotline={hotline}
      hotlineLabel={text(data, "hotlineLabel")}
      hotlineNote={text(data, "hotlineNote")}
      buttonLabel={text(data, "buttonLabel")}
      buttonHref={text(data, "buttonHref")}
    />
  );
}

function CompanyInfoBlock({ section, company, first }: { section: Section; company: CompanyInfo; first: boolean }) {
  const { data } = section;
  const aside = items(data, "asideItems");
  const withAside = section.variant === "with-aside" && aside.length > 0;
  const rows: Array<[string, ReactNode]> = [
    ["Tên pháp lý", company.legalNameVN],
    ["Mã số thuế", company.taxCode],
    ["Ngày thành lập", company.established],
    ["Người đại diện", `${company.representative} - ${company.representativeTitle}`],
    ["Trụ sở chính", company.hq.address],
    ["VP giao dịch", company.office.address],
    ["Hotline", <a key="tel" href={telHref(company.hotline)} className="text-[var(--accent-text)] hover:underline">{company.hotline}</a>],
    ["Email", <a key="mail" href={`mailto:${company.email}`} className="text-[var(--accent-text)] hover:underline break-words">{company.email}</a>]
  ];
  return (
    <Band section={section}>
      <div className={`grid grid-cols-[minmax(0,1fr)] gap-5 ${withAside ? "lg:grid-cols-2" : "max-w-3xl"}`}>
        <article className="content-panel">
          {text(data, "title") ? <Heading first={first}>{text(data, "title")}</Heading> : null}
          <dl className="mt-5 grid grid-cols-[minmax(0,1fr)] gap-4 text-sm">
            {rows.map(([label, value]) => (
              <div className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-2" key={label}>
                <dt className="text-[var(--ink-muted)] font-medium">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </article>
        {withAside ? (
          <article className="content-panel">
            {text(data, "asideTitle") ? <h2>{text(data, "asideTitle")}</h2> : null}
            <div className="mt-5 grid gap-5">
              {aside.map((item, index) => (
                <div key={index} className="border-b border-[var(--line)] pb-5 last:border-0 last:pb-0 relative pl-10">
                  <div aria-hidden="true" className="absolute left-0 top-0.5 text-xl font-black text-[var(--accent)] opacity-50">{String(index + 1).padStart(2, "0")}</div>
                  <div className="flex flex-wrap items-center gap-2.5 mb-2">
                    <h3 className="font-semibold text-lg">{text(item, "title")}</h3>
                    {text(item, "subtitle") ? <span className="text-[var(--ink-muted)] text-[0.7rem] uppercase tracking-wider px-2 py-0.5 bg-[var(--contact-grid-soft)] border border-[var(--line)] rounded">{text(item, "subtitle")}</span> : null}
                  </div>
                  {text(item, "description") ? <p className="!mt-0 text-[var(--ink-muted)] leading-relaxed text-sm">{text(item, "description")}</p> : null}
                </div>
              ))}
            </div>
          </article>
        ) : null}
      </div>
    </Band>
  );
}

function Team({ section, first }: { section: Section; first: boolean }) {
  const { data } = section;
  const stats = items(data, "stats");
  const departments = items(data, "departments");
  return (
    <Band section={section}>
      {text(data, "title") ? <Heading first={first}>{text(data, "title")}</Heading> : null}
      {stats.length ? (
        <div className={`mt-8 grid gap-5 text-center ${statColumns(stats.length)}`}>
          {stats.map((stat, index) => (
            <div className="content-panel" key={index}>
              <div className="text-4xl font-bold text-[var(--accent)]">{text(stat, "value")}</div>
              <div className="mt-2 font-medium">{text(stat, "label")}</div>
            </div>
          ))}
        </div>
      ) : null}
      {departments.length ? (
        <div className="content-panel mt-5">
          {text(data, "departmentsTitle") ? <h3 className="font-semibold text-lg mb-4">{text(data, "departmentsTitle")}</h3> : null}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {departments.map((department, index) => (
              <div key={index} className="flex justify-between border-b border-[var(--line)] pb-2 last:border-0">
                <span>{text(department, "name")}</span>
                <span className="font-medium text-[var(--accent-text)]">{text(department, "count")}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </Band>
  );
}

function Partners({ section, first }: { section: Section; first: boolean }) {
  const { data } = section;
  const picked = new Set(strings(data, "logos"));
  const logos = PARTNER_LOGOS.filter((logo) => picked.has(logo.value));
  return (
    <Band section={section}>
      <BlockHeader title={text(data, "title")} description={text(data, "description")} first={first} />
      <ul className={section.variant === "strip" ? "flex flex-wrap items-center justify-center gap-4" : "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6"}>
        {logos.map((logo) => (
          <li key={logo.value} className={`relative h-20 bg-white border border-[var(--line)] ps-radius-card ${section.variant === "strip" ? "w-36" : ""}`}>
            <Image src={logo.src} alt={logo.label} fill sizes="160px" className="object-contain p-4" unoptimized={logo.src.endsWith(".svg")} />
          </li>
        ))}
      </ul>
    </Band>
  );
}

function Faq({ section, first }: { section: Section; first: boolean }) {
  const { data } = section;
  return (
    <Band section={section}>
      <div className="content-panel mx-auto max-w-4xl">
        {text(data, "title") ? <Heading first={first}>{text(data, "title")}</Heading> : null}
        {text(data, "description") ? <p>{text(data, "description")}</p> : null}
        <FaqList items={items(data, "items").map((item) => ({ question: text(item, "question"), answer: text(item, "answer") }))} />
      </div>
    </Band>
  );
}

export function FaqList({ items: entries }: { items: readonly { question: string; answer: string }[] }) {
  return (
    <div className="mt-5">
      {entries.map((item, index) => (
        <details className="faq-item" key={index} open={index === 0}>
          <summary><h3 className="font-semibold text-lg">{item.question}</h3><IconPlus size={20} stroke={2} aria-hidden="true" /></summary>
          <RichText value={item.answer} />
        </details>
      ))}
    </div>
  );
}

function renderSection(section: Section, context: Context): ReactNode {
  const { company, first, slots, crumbs, contactPrefill } = context;
  switch (section.type) {
    case "hero": return <Hero section={section} first={first} />;
    case "pageHeader": return <PageHeader section={section} first={first} crumbs={crumbs} />;
    case "cards": return <Cards section={section} first={first} />;
    case "stats": return <Stats section={section} first={first} />;
    case "text": return <TextBlock section={section} first={first} />;
    case "columns": return <Columns section={section} first={first} />;
    case "checklist": return <Checklist section={section} first={first} />;
    case "imageText": return <ImageText section={section} first={first} />;
    case "cta": return <Cta section={section} company={company} />;
    case "companyInfo": return <CompanyInfoBlock section={section} company={company} first={first} />;
    case "team": return <Team section={section} first={first} />;
    case "partners": return <Partners section={section} first={first} />;
    case "faq": return <Faq section={section} first={first} />;
    case "productCatalog":
    case "projectsGrid": {
      const slot = slots[section.type];
      return slot ? <div id={section.id} data-section-type={section.type}>{slot(section)}</div> : null;
    }
    case "contactForm": {
      const data = section.data;
      return (
        <ContactBlueprint
          id={section.id}
          eyebrow={text(data, "eyebrow")}
          title={text(data, "title")}
          description={text(data, "description")}
          headingLevel={first ? 1 : 2}
          legalName={data.showLegalName ? company.legalNameVN : ""}
          motto={data.showLegalName ? company.motto : ""}
          formEyebrow={text(data, "formEyebrow")}
          formTitle={text(data, "formTitle")}
          formDescription={text(data, "formDescription")}
          hotline={company.hotline}
          prefill={contactPrefill}
          metrics={[
            { label: company.hq.label, value: company.hq.address, icon: "map-pin", offset: "none" },
            { label: company.office.label, value: company.office.address, icon: "map-pin", offset: "small" },
            { label: "Hotline", value: company.hotline, icon: "phone", href: telHref(company.hotline), offset: "large" },
            { label: "Email", value: company.email, icon: "mail", href: `mailto:${company.email}`, offset: "small" }
          ]}
        />
      );
    }
  }
}

// Only visible sections are described, so the markup always matches the page.
function structuredData(page: PageKey, sections: readonly Section[]): JsonLdNode[] {
  const { service, description, crumb, parent } = PAGE_SEO[page];
  const questions = sections.filter((section) => section.type === "faq").flatMap((section) => items(section.data, "items"))
    .map((item) => ({ question: text(item, "question"), answer: text(item, "answer") }));
  return [
    // Pages below another one print their path, which carries this data itself.
    ...(page !== "home" && !parent ? [breadcrumbNode([PAGE_SEO.home.crumb, crumb], absoluteUrl)] : []),
    ...(service ? [serviceNode({ name: service, description, path: crumb.path }, absoluteUrl)] : []),
    ...(questions.length ? [faqNode(questions)] : [])
  ];
}

type PageSectionsProps = { page: PageKey; document: PageDocument; slots?: SectionSlots; contactPrefill?: string };

export async function PageSections({ page, document, slots = {}, contactPrefill }: PageSectionsProps) {
  const company = await getCompanyInfo();
  const visible = document.sections.filter((section) => !section.hidden);
  const nodes = structuredData(page, visible);
  // Main pages keep their plain header; only pages below another one show a path.
  const crumbs = PAGE_SEO[page].parent ? pageCrumbs(page) : [];
  return (
    <main id="content">
      {nodes.length ? <JsonLd nodes={nodes} /> : null}
      {visible.map((section, index) => (
        <Fragment key={section.id}>{renderSection(section, { company, first: index === 0, slots, crumbs, contactPrefill })}</Fragment>
      ))}
    </main>
  );
}
