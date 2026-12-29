import Image from "next/image";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { IconArrowRight, IconCheck, IconPlus } from "@tabler/icons-react";
import { ContactBlock } from "@/components/contact-block";
import { JsonLd } from "@/components/json-ld";
import { PageIntro } from "@/components/page-intro";
import { ProjectCard } from "@/components/project-card";
import { RichText } from "@/components/rich-text";
import { SectionIcon } from "@/components/page-sections/section-icon";
import { telHref, type CompanyInfo } from "@/lib/company-settings-contract";
import { PARTNER_LOGOS, type FieldValues, type PageDocument, type PageKey, type Section } from "@/lib/page-builder/schema";
import { getProjects } from "@/lib/projects-repository";
import { faqNode, serviceNode, type Crumb, type JsonLdNode } from "@/lib/seo/json-ld";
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

function SmartImage({ src, alt, className = "object-cover", sizes, priority }: { src: string; alt: string; className?: string; sizes: string; priority?: boolean }) {
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={className} unoptimized={src.endsWith(".svg")} />;
}

function Heading({ first, className, children }: { first: boolean; className?: string; children: ReactNode }) {
  return first ? <h1 className={className}>{children}</h1> : <h2 className={className}>{children}</h2>;
}

const GRID_COLUMNS: Record<string, string> = {
  "2": "md:grid-cols-2",
  "3": "md:grid-cols-3",
  "4": "sm:grid-cols-2 lg:grid-cols-4"
};

// Wrapper for content blocks: colour tone and vertical rhythm come from the
// layout; components below only use theme variables so they adapt to tone.
function Band({ section, children }: { section: Section; children: ReactNode }) {
  return (
    <section id={section.id} className="ps-section" data-tone={section.tone} data-spacing={section.spacing} data-section-type={section.type}>
      <div className="site-shell">{children}</div>
    </section>
  );
}

function BlockHeader({ title, description, first }: { title: string; description?: string; first: boolean }) {
  if (!title && !description) return null;
  return (
    <div className="mb-8 max-w-3xl md:mb-10">
      {title ? <Heading first={first}>{title}</Heading> : null}
      {description ? <p className="mt-3 max-w-[62ch] text-[var(--ink-muted)]">{description}</p> : null}
    </div>
  );
}

function Buttons({ data, onImage = false }: { data: FieldValues; onImage?: boolean }) {
  const primary = text(data, "primaryLabel") && text(data, "primaryHref");
  const secondary = text(data, "secondaryLabel") && text(data, "secondaryHref");
  if (!primary && !secondary) return null;
  return (
    <div className="flex flex-wrap gap-3">
      {primary ? <Link className="button-primary" href={text(data, "primaryHref")}>{text(data, "primaryLabel")}</Link> : null}
      {secondary ? <Link className={`button-secondary ${onImage ? "border-white/70 text-white hover:border-white hover:text-white" : ""}`} href={text(data, "secondaryHref")}>{text(data, "secondaryLabel")}</Link> : null}
    </div>
  );
}

const OVERLAYS: Record<string, string> = {
  light: "bg-gradient-to-r from-[#08130d]/70 via-[#08130d]/45 to-[#08130d]/10",
  medium: "bg-gradient-to-r from-[#08130d]/80 via-[#08130d]/60 to-[#08130d]/20",
  strong: "bg-[#08130d]/75"
};

function Hero({ section, first }: { section: Section; first: boolean }) {
  const { data } = section;
  const image = text(data, "image");
  const eyebrow = text(data, "eyebrow");
  const description = text(data, "description");

  if (section.variant === "split") {
    return (
      <section id={section.id} className="bg-[var(--surface)] lg:grid lg:min-h-[min(38rem,calc(100dvh-4.5rem))] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]" data-section-type="hero">
        <div className="flex flex-col items-start justify-center gap-5 px-4 py-10 md:px-8 lg:py-16 lg:pl-[max(2rem,calc(100%-640px))] lg:pr-14">
          {eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}
          <Heading first={first}>{text(data, "title")}</Heading>
          {description ? <p className="max-w-[46ch] text-lg text-[var(--ink-muted)]">{description}</p> : null}
          <Buttons data={data} />
        </div>
        {image ? (
          <div className="relative aspect-[4/3] bg-[var(--surface-muted)] md:aspect-[16/9] lg:aspect-auto">
            <SmartImage src={image} alt={text(data, "imageAlt")} sizes="(min-width: 1024px) 50vw, 100vw" priority={first} />
          </div>
        ) : null}
      </section>
    );
  }

  const centered = section.variant === "centered";
  return (
    <section id={section.id} className="relative flex min-h-[min(40rem,calc(100dvh-4.5rem))] items-center bg-[var(--deep)]" data-section-type="hero">
      {image ? (
        <div className="absolute inset-0">
          <SmartImage src={image} alt={text(data, "imageAlt")} priority={first} sizes="100vw" />
          <div className={`absolute inset-0 ${centered ? "bg-[#08130d]/65" : OVERLAYS[text(data, "overlay")] ?? OVERLAYS.medium}`} />
        </div>
      ) : null}
      <div className="site-shell relative py-16">
        <div className={`flex max-w-2xl flex-col gap-5 ${centered ? "mx-auto items-center text-center" : "items-start"}`}>
          {eyebrow ? <p className="font-bold text-white">{eyebrow}</p> : null}
          <Heading first={first} className="text-white">{text(data, "title")}</Heading>
          {description ? <p className="max-w-[46ch] text-lg text-white">{description}</p> : null}
          <Buttons data={data} onImage />
        </div>
      </div>
    </section>
  );
}

function PageHeader({ section, first, crumbs }: { section: Section; first: boolean; crumbs: readonly Crumb[] }) {
  const { data } = section;
  const metrics = section.variant === "simple" ? [] : items(data, "metrics");
  return (
    <PageIntro id={section.id} crumbs={first ? crumbs : undefined} eyebrow={text(data, "eyebrow")} title={text(data, "title")} description={text(data, "description")} headingLevel={first ? 1 : 2}>
      {metrics.length ? (
        <div className="mt-8">
          {text(data, "metricsIntro") ? <p className="mb-3 font-semibold">{text(data, "metricsIntro")}</p> : null}
          <dl className="flex flex-wrap gap-x-12 gap-y-5">
            {metrics.map((metric, index) => (
              <div className="flex flex-col-reverse justify-end" key={index}>
                <dt className="text-[var(--ink-muted)]">{text(metric, "label")}{text(metric, "detail") ? <span className="block text-sm">{text(metric, "detail")}</span> : null}</dt>
                <dd className="text-3xl font-extrabold text-[var(--accent)]">{text(metric, "value")}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
      {text(data, "signature") ? <p className="mt-6 text-sm text-[var(--ink-muted)]">{text(data, "signature")}</p> : null}
    </PageIntro>
  );
}

function CardTitle({ card, className, level = 3 }: { card: FieldValues; className?: string; level?: 2 | 3 }) {
  const href = text(card, "href");
  const Heading = level === 2 ? "h2" : "h3";
  return <Heading className={className}>{href ? <Link className="stretched-link" href={href}>{text(card, "title")}</Link> : text(card, "title")}</Heading>;
}

// First card: wide, photo beside text on the brand colour. The rest: two up.
function Showcase({ cards, level }: { cards: FieldValues[]; level: 2 | 3 }) {
  const [lead, ...others] = cards;
  if (!lead) return null;
  const arrow = <IconArrowRight className="mt-4 text-[var(--accent)] transition-transform group-hover:translate-x-1" size={24} stroke={1.8} aria-hidden="true" />;
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <article className={`group relative grid overflow-hidden rounded-[var(--radius-card)] bg-[var(--accent-fill)] text-[var(--on-accent)] md:col-span-2 ${text(lead, "image") ? "md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" : ""}`}>
        <div className="flex flex-col justify-center p-6 md:p-10">
          <CardTitle card={lead} className="text-2xl md:text-3xl" level={level} />
          {text(lead, "subtitle") ? <p className="mt-2 font-semibold">{text(lead, "subtitle")}</p> : null}
          <p className="mt-3">{text(lead, "description")}</p>
          {text(lead, "href") ? <IconArrowRight className="mt-5 transition-transform group-hover:translate-x-1" size={26} stroke={1.8} aria-hidden="true" /> : null}
        </div>
        {text(lead, "image") ? (
          <div className="relative order-first aspect-[4/3] md:order-none md:aspect-auto md:min-h-88">
            <SmartImage src={text(lead, "image")} alt={text(lead, "imageAlt")} sizes="(min-width: 768px) 60vw, 100vw" />
          </div>
        ) : null}
      </article>
      {others.map((card, index) => (
        <article className={`group relative overflow-hidden rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] transition-colors hover:border-[var(--accent)] ${others.length % 2 === 1 && index === others.length - 1 ? "md:col-span-2" : ""}`} key={index}>
          {text(card, "image") ? (
            <div className="relative aspect-[16/9] bg-[var(--surface-muted)]">
              <SmartImage src={text(card, "image")} alt={text(card, "imageAlt")} sizes="(min-width: 768px) 50vw, 100vw" />
            </div>
          ) : null}
          <div className="p-6">
            <CardTitle card={card} className="text-xl" level={level} />
            {text(card, "subtitle") ? <p className="mt-1 font-semibold text-[var(--ink-muted)]">{text(card, "subtitle")}</p> : null}
            <p className="mt-2 text-[var(--ink-muted)]">{text(card, "description")}</p>
            {text(card, "href") ? arrow : null}
          </div>
        </article>
      ))}
    </div>
  );
}

function Steps({ cards }: { cards: FieldValues[] }) {
  const columns = cards.length >= 5 ? "lg:grid-cols-5" : cards.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3";
  return (
    <ol className={`grid gap-x-6 gap-y-6 ${columns}`}>
      {cards.map((card, index) => (
        <li className="grid grid-cols-[2.5rem_1fr] gap-x-3 lg:block" key={index}>
          <div className="flex items-center gap-3 lg:mb-4">
            <span className="grid h-10 w-10 flex-none place-items-center rounded-full bg-[var(--accent-fill)] font-bold text-[var(--on-accent)]" aria-hidden="true">{index + 1}</span>
            {index < cards.length - 1 ? <span className="hidden h-px flex-1 bg-[var(--line)] lg:block" aria-hidden="true" /> : null}
          </div>
          <div>
            <h3>{text(card, "title")}</h3>
            <p className="mt-1.5 text-[var(--ink-muted)]">{text(card, "description")}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function Cards({ section, first }: { section: Section; first: boolean }) {
  const { data } = section;
  const cards = items(data, "items");
  const columns = GRID_COLUMNS[text(data, "columns")] ?? GRID_COLUMNS["3"];
  const header = <BlockHeader title={text(data, "title")} description={text(data, "description")} first={first} />;

  if (section.variant === "showcase") return <Band section={section}>{header}<Showcase cards={cards} level={text(data, "title") ? 3 : 2} /></Band>;
  if (section.variant === "steps") return <Band section={section}>{header}<Steps cards={cards} /></Band>;

  if (section.variant === "numbered") {
    return (
      <Band section={section}>
        {header}
        <ol className="grid max-w-4xl gap-6">
          {cards.map((card, index) => (
            <li key={index} className="relative grid grid-cols-[2.5rem_1fr] gap-3">
              <span className="text-xl font-extrabold text-[var(--accent)]" aria-hidden="true">{index + 1}</span>
              <div>
                <CardTitle card={card} />
                {text(card, "subtitle") ? <p className="text-sm font-semibold text-[var(--ink-muted)]">{text(card, "subtitle")}</p> : null}
                {text(card, "description") ? <p className="mt-1 text-[var(--ink-muted)]">{text(card, "description")}</p> : null}
              </div>
            </li>
          ))}
        </ol>
      </Band>
    );
  }

  const plain = section.variant === "icon-grid";
  return (
    <Band section={section}>
      {header}
      <div className={`grid ${plain ? "grid-cols-2 gap-x-6 gap-y-8" : "gap-5"} ${columns}`}>
        {cards.map((card, index) => (
          <article key={index} className={`relative ${plain ? "" : "panel"} ${text(card, "href") ? "transition-colors hover:border-[var(--accent)]" : ""}`}>
            {text(card, "icon") ? <SectionIcon name={card.icon} className="mb-3 text-[var(--accent)]" size={30} stroke={1.6} /> : null}
            <CardTitle card={card} />
            {text(card, "subtitle") ? <p className="mt-1 text-sm font-semibold text-[var(--ink-muted)]">{text(card, "subtitle")}</p> : null}
            {text(card, "description") ? <p className="mt-2 text-[var(--ink-muted)]">{text(card, "description")}</p> : null}
          </article>
        ))}
      </div>
    </Band>
  );
}

function StatList({ stats, panels }: { stats: FieldValues[]; panels: boolean }) {
  const columns = stats.length >= 4 ? "md:grid-cols-4" : stats.length === 3 ? "md:grid-cols-3" : "";
  return (
    <dl className={`grid grid-cols-2 gap-x-6 gap-y-7 ${panels ? "gap-5" : ""} ${columns}`}>
      {stats.map((stat, index) => (
        <div className={`flex flex-col-reverse justify-end ${panels ? "panel" : ""}`} key={index}>
          <dt className="mt-1 text-[var(--ink-muted)]">{text(stat, "label")}</dt>
          <dd className="text-3xl font-extrabold leading-tight text-[var(--accent)] md:text-4xl">{text(stat, "value")}</dd>
        </div>
      ))}
    </dl>
  );
}

function Stats({ section, first }: { section: Section; first: boolean }) {
  const { data } = section;
  return (
    <Band section={section}>
      <BlockHeader title={text(data, "title")} description={text(data, "description")} first={first} />
      <StatList stats={items(data, "items")} panels={section.variant === "panels"} />
    </Band>
  );
}

function TextBlock({ section, first }: { section: Section; first: boolean }) {
  const { data } = section;
  const width = text(data, "width") === "wide" ? "" : "max-w-[70ch]";
  const centered = section.variant === "centered";
  return (
    <Band section={section}>
      <div className={`${section.variant === "panel" ? "panel" : ""} ${width} ${centered ? "mx-auto text-center" : ""}`}>
        {text(data, "eyebrow") ? <p className="eyebrow mb-2">{text(data, "eyebrow")}</p> : null}
        {text(data, "title") ? <Heading first={first}>{text(data, "title")}</Heading> : null}
        <RichText value={text(data, "body")} className="mt-4 text-[var(--ink-muted)]" />
      </div>
    </Band>
  );
}

function Columns({ section, first }: { section: Section; first: boolean }) {
  const { data } = section;
  const columns = items(data, "items");
  const grid = columns.length >= 4 ? "lg:grid-cols-4 md:grid-cols-2" : columns.length === 3 ? "lg:grid-cols-3" : columns.length === 2 ? "md:grid-cols-2" : "";
  const panels = section.variant === "panels";
  return (
    <Band section={section}>
      <BlockHeader title={text(data, "title")} first={first} />
      <div className={`grid ${panels ? "gap-5" : "gap-x-14 gap-y-10"} ${grid}`}>
        {columns.map((column, index) => (
          <div className={panels ? "panel" : ""} key={index}>
            {text(column, "icon") ? <SectionIcon name={column.icon} className="mb-3 text-[var(--accent)]" size={28} stroke={1.6} /> : null}
            <Heading first={first && !text(data, "title") && index === 0} className="text-2xl">{text(column, "title")}</Heading>
            <RichText value={text(column, "body")} className="mt-3 text-[var(--ink-muted)]" />
          </div>
        ))}
      </div>
    </Band>
  );
}

function Checklist({ section, first }: { section: Section; first: boolean }) {
  const { data } = section;
  const twoColumns = section.variant === "two-column";
  return (
    <Band section={section}>
      <div className={twoColumns ? "" : "panel max-w-3xl"}>
        <BlockHeader title={text(data, "title")} description={text(data, "description")} first={first} />
        <ul className={`check-list ${twoColumns ? "max-w-5xl gap-x-12 md:grid-cols-2" : ""}`}>
          {strings(data, "items").map((item, index) => <li key={index}><IconCheck size={20} stroke={2.4} aria-hidden="true" /><span>{item}</span></li>)}
        </ul>
      </div>
    </Band>
  );
}

function ImageText({ section, first }: { section: Section; first: boolean }) {
  const { data } = section;
  const image = text(data, "image");
  return (
    <Band section={section}>
      <div className={`grid items-center gap-8 lg:gap-16 ${image ? "lg:grid-cols-2" : ""}`}>
        {image ? (
          <div className={`media-frame aspect-[4/3] ${section.variant === "image-left" ? "" : "lg:order-2"}`}>
            <SmartImage src={image} alt={text(data, "imageAlt")} sizes="(min-width: 1024px) 50vw, 100vw" />
          </div>
        ) : null}
        <div className="flex max-w-[62ch] flex-col items-start gap-4">
          {text(data, "eyebrow") ? <p className="eyebrow">{text(data, "eyebrow")}</p> : null}
          <Heading first={first}>{text(data, "title")}</Heading>
          <RichText value={text(data, "body")} className="text-[var(--ink-muted)]" />
          {text(data, "primaryLabel") && text(data, "primaryHref") ? (
            <Link className="text-link" href={text(data, "primaryHref")}>{text(data, "primaryLabel")}<IconArrowRight size={18} stroke={2} aria-hidden="true" /></Link>
          ) : null}
        </div>
      </div>
    </Band>
  );
}

function Cta({ section, company }: { section: Section; company: CompanyInfo }) {
  const { data } = section;
  const hotline = data.showHotline ? company.hotline : null;
  const image = section.variant === "image" ? text(data, "image") : "";
  const hasButton = text(data, "buttonLabel") && text(data, "buttonHref");
  const eyebrow = text(data, "eyebrow") || text(data, "label");
  const copy = (
    <div className="max-w-2xl">
      {eyebrow ? <p className="mb-1 font-semibold text-[var(--ink-muted)]">{eyebrow}</p> : null}
      <h2>{text(data, "title")}</h2>
      {text(data, "description") ? <p className="mt-3 text-[var(--ink-muted)]">{text(data, "description")}</p> : null}
    </div>
  );
  const actions = (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
      {hotline ? (
        <a className="group" href={telHref(hotline)}>
          {text(data, "hotlineLabel") ? <span className="block text-sm text-[var(--ink-muted)]">{text(data, "hotlineLabel")}</span> : null}
          <span className="block whitespace-nowrap text-2xl font-extrabold tabular-nums group-hover:underline">{hotline}</span>
        </a>
      ) : null}
      {hasButton ? <Link className="button-primary" href={text(data, "buttonHref")}>{text(data, "buttonLabel")}</Link> : null}
      {text(data, "hotlineNote") ? <p className="w-full text-sm text-[var(--ink-muted)]">{text(data, "hotlineNote")}</p> : null}
    </div>
  );
  if (image) {
    return (
      <section id={section.id} className="ps-section !p-0" data-tone="accent" data-section-type="cta">
        <div className="grid lg:grid-cols-2">
          <div className="relative aspect-[16/9] lg:aspect-auto lg:min-h-96"><SmartImage src={image} alt="" sizes="(min-width: 1024px) 50vw, 100vw" /></div>
          <div className="flex flex-col justify-center gap-7 px-4 py-12 md:px-8 lg:px-14 lg:pr-[max(2rem,calc(100%-640px))]">{copy}{actions}</div>
        </div>
      </section>
    );
  }
  return (
    <section id={section.id} className="ps-section" data-tone="accent" data-spacing="compact" data-section-type="cta">
      <div className="site-shell flex flex-col gap-7 py-4 lg:flex-row lg:items-center lg:justify-between">{copy}{actions}</div>
    </section>
  );
}

function CompanyInfoBlock({ section, company, first }: { section: Section; company: CompanyInfo; first: boolean }) {
  const { data } = section;
  const aside = items(data, "asideItems");
  const withAside = section.variant === "with-aside" && aside.length > 0;
  const link = "text-[var(--accent)] underline underline-offset-4";
  const rows: Array<[string, ReactNode]> = [
    ["Tên pháp lý", company.legalNameVN],
    ["Tên tiếng Anh", company.legalNameEN],
    ["Mã số thuế", company.taxCode],
    ["Ngày thành lập", company.established],
    ["Người đại diện", `${company.representative}, ${company.representativeTitle}`],
    ["Trụ sở chính", company.hq.address],
    ["Văn phòng giao dịch", company.office.address],
    ["Hotline", <a key="tel" href={telHref(company.hotline)} className={link}>{company.hotline}</a>],
    ["Email", <a key="mail" href={`mailto:${company.email}`} className={`${link} break-all`}>{company.email}</a>]
  ];
  return (
    <Band section={section}>
      <div className={`grid gap-10 ${withAside ? "lg:grid-cols-2 lg:gap-16" : ""}`}>
        <div>
          <BlockHeader title={text(data, "title")} first={first} />
          <dl className={`grid gap-x-12 gap-y-5 ${withAside ? "" : "md:grid-cols-2 lg:grid-cols-3"}`}>
            {rows.map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm font-semibold text-[var(--ink-muted)]">{label}</dt>
                <dd className="mt-0.5">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
        {withAside ? (
          <div>
            {text(data, "asideTitle") ? <h2 className="mb-6 text-2xl">{text(data, "asideTitle")}</h2> : null}
            <div className="grid gap-6">
              {aside.map((item, index) => (
                <div key={index}>
                  <h3>{text(item, "title")}</h3>
                  {text(item, "subtitle") ? <p className="text-sm font-semibold text-[var(--ink-muted)]">{text(item, "subtitle")}</p> : null}
                  {text(item, "description") ? <p className="mt-1 text-[var(--ink-muted)]">{text(item, "description")}</p> : null}
                </div>
              ))}
            </div>
          </div>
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
      <BlockHeader title={text(data, "title")} first={first} />
      {stats.length ? <StatList stats={stats} panels={false} /> : null}
      {departments.length ? (
        <div className={stats.length ? "mt-10" : ""}>
          {text(data, "departmentsTitle") ? <h3 className="mb-4">{text(data, "departmentsTitle")}</h3> : null}
          <dl className="grid gap-x-12 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {departments.map((department, index) => (
              <div key={index} className="flex justify-between gap-4">
                <dt>{text(department, "name")}</dt>
                <dd className="font-semibold tabular-nums">{text(department, "count")}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
    </Band>
  );
}

function Partners({ section, first }: { section: Section; first: boolean }) {
  const { data } = section;
  const picked = new Set(strings(data, "logos"));
  const logos = PARTNER_LOGOS.filter((logo) => picked.has(logo.value));
  const strip = section.variant === "strip";
  return (
    <Band section={section}>
      <BlockHeader title={text(data, "title")} description={text(data, "description")} first={first} />
      {/* The logo files have white backgrounds, so they sit on white in both themes. */}
      <ul className={`grid items-center rounded-[var(--radius-card)] bg-white ${strip ? "grid-cols-3 gap-x-4 gap-y-2 p-4 sm:grid-cols-4 lg:grid-cols-6 lg:px-8" : "grid-cols-2 gap-4 p-6 sm:grid-cols-3 lg:grid-cols-4"}`}>
        {logos.map((logo) => (
          <li key={logo.value} className={`relative ${strip ? "h-16" : "h-24"}`}>
            <Image src={logo.src} alt={logo.label} fill sizes="200px" className="object-contain p-3" unoptimized={logo.src.endsWith(".svg")} />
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
      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          {text(data, "title") ? <Heading first={first}>{text(data, "title")}</Heading> : null}
          {text(data, "description") ? <p className="mt-3 text-[var(--ink-muted)]">{text(data, "description")}</p> : null}
        </div>
        <FaqList items={items(data, "items").map((item) => ({ question: text(item, "question"), answer: text(item, "answer") }))} />
      </div>
    </Band>
  );
}

export function FaqList({ items: entries }: { items: readonly { question: string; answer: string }[] }) {
  return (
    <div>
      {entries.map((item, index) => (
        <details className="faq-item" key={index} open={index === 0}>
          <summary><h3>{item.question}</h3><IconPlus size={22} stroke={1.8} aria-hidden="true" /></summary>
          <div className="grid gap-3"><RichText value={item.answer} /></div>
        </details>
      ))}
    </div>
  );
}

async function FeaturedProjects({ section, first }: { section: Section; first: boolean }) {
  const { data } = section;
  const pillar = text(data, "pillar");
  const { projects } = await getProjects();
  const matching = projects.filter((project) => pillar === "all" || !pillar || project.pillar === pillar);
  // Projects with a photo first; the site order is otherwise kept.
  const picked = [...matching.filter((project) => project.images.length), ...matching.filter((project) => !project.images.length)].slice(0, Number(text(data, "limit")) || 3);
  if (!picked.length) return null;
  const [lead, ...others] = picked;
  return (
    <Band section={section}>
      <BlockHeader title={text(data, "title")} description={text(data, "description")} first={first} />
      <div className={`grid gap-5 ${others.length ? "lg:grid-cols-2" : ""}`}>
        <ProjectCard project={lead} size="large" headingLevel={3} />
        {others.length ? (
          <div className={`grid gap-5 ${others.length > 1 ? "lg:grid-rows-2" : ""}`}>
            {others.map((project) => <ProjectCard key={project.id} project={project} size="row" headingLevel={3} />)}
          </div>
        ) : null}
      </div>
      {text(data, "linkLabel") && text(data, "linkHref") ? (
        <Link className="text-link mt-6" href={text(data, "linkHref")}>{text(data, "linkLabel")}<IconArrowRight size={18} stroke={2} aria-hidden="true" /></Link>
      ) : null}
    </Band>
  );
}

function renderSection(section: Section, context: Context): ReactNode {
  const { company, first, slots, crumbs } = context;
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
    case "featuredProjects": return <FeaturedProjects section={section} first={first} />;
    case "productCatalog":
    case "projectsGrid": {
      const slot = slots[section.type];
      return slot ? <div id={section.id} data-section-type={section.type}>{slot(section)}</div> : null;
    }
    case "contactForm": {
      const data = section.data;
      return (
        <ContactBlock
          id={section.id}
          crumbs={first ? crumbs : undefined}
          company={company}
          eyebrow={text(data, "eyebrow")}
          title={text(data, "title")}
          description={text(data, "description")}
          headingLevel={first ? 1 : 2}
          showLegalName={data.showLegalName === true}
          formEyebrow={text(data, "formEyebrow")}
          formTitle={text(data, "formTitle")}
          formDescription={text(data, "formDescription")}
          prefill={context.contactPrefill}
        />
      );
    }
  }
}

function structuredData(page: PageKey, sections: readonly Section[]): JsonLdNode[] {
  const questions = sections
    .filter((section) => section.type === "faq")
    .flatMap((section) => items(section.data, "items").map((item) => ({ question: text(item, "question"), answer: text(item, "answer") })));
  const { service, description, crumb } = PAGE_SEO[page];
  return [
    ...(service ? [serviceNode({ name: service, description, path: crumb.path }, absoluteUrl)] : []),
    ...(questions.length ? [faqNode(questions)] : [])
  ];
}

type PageSectionsProps = { page: PageKey; document: PageDocument; slots?: SectionSlots; contactPrefill?: string };

export async function PageSections({ page, document, slots = {}, contactPrefill }: PageSectionsProps) {
  const company = await getCompanyInfo();
  const visible = document.sections.filter((section) => !section.hidden);
  const nodes = structuredData(page, visible);
  const crumbs = page === "home" ? [] : pageCrumbs(page);
  return (
    <main id="content">
      {nodes.length ? <JsonLd nodes={nodes} /> : null}
      {visible.map((section, index) => (
        <Fragment key={section.id}>{renderSection(section, { company, first: index === 0, slots, crumbs, contactPrefill })}</Fragment>
      ))}
    </main>
  );
}
