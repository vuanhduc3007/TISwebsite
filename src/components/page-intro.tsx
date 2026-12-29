import type { ReactNode } from "react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import type { Crumb } from "@/lib/seo/json-ld";

type PageIntroProps = {
  id?: string;
  crumbs?: readonly Crumb[];
  eyebrow?: string;
  title: string;
  description?: string;
  headingLevel?: 1 | 2;
  children?: ReactNode;
};

/** Opening of every inner page: where you are, what this is, one short answer. */
export function PageIntro({ id, crumbs, eyebrow, title, description, headingLevel = 1, children }: PageIntroProps) {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  return (
    <div id={id} className="site-shell pb-10 pt-6 md:pb-12 md:pt-8" data-section-type="pageHeader">
      {crumbs?.length ? <Breadcrumbs items={crumbs} /> : null}
      {eyebrow ? <p className="eyebrow mt-6">{eyebrow}</p> : null}
      <Heading className={`${eyebrow ? "mt-2" : "mt-6"} max-w-4xl`}>{title}</Heading>
      {description ? <p className="mt-4 max-w-[62ch] text-lg text-[var(--ink-muted)]">{description}</p> : null}
      {children}
    </div>
  );
}
