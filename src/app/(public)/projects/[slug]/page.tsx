import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { IconArrowRight } from "@tabler/icons-react";
import { JsonLd } from "@/components/json-ld";
import { PageIntro } from "@/components/page-intro";
import { ProjectCard } from "@/components/project-card";
import { PILLAR_LABELS, type Project, type ProjectPillar } from "@/lib/projects-contract";
import { getProjectBySlug, getProjects } from "@/lib/projects-repository";
import { articleNode } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { PAGE_SEO } from "@/lib/seo/pages";
import { absoluteUrl } from "@/lib/seo/urls";

type ProjectPageProps = { params: Promise<{ slug: string }> };

const SOLUTION_PAGE: Record<ProjectPillar, "solar" | "it" | "me"> = { renewable: "solar", it: "it", me: "me" };

function summary(project: Project) {
  return `TIS thực hiện ${project.name.charAt(0).toLocaleLowerCase("vi")}${project.name.slice(1)} cho ${project.client}${project.location ? ` tại ${project.location}` : ""}.`
    + (project.valueNumber > 0 ? ` Giá trị hợp đồng ${project.value}` : "")
    + (project.date ? `${project.valueNumber > 0 ? ", ký" : " Ký hợp đồng"} ${project.date}.` : ".");
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const project = await getProjectBySlug((await params).slug);
  if (!project) return { title: "Không tìm thấy dự án", robots: { index: false } };
  const cover = project.images[0];
  return pageMetadata({
    title: `${project.name}: ${project.client}`,
    description: summary(project),
    path: project.path,
    image: cover ? { url: cover.url, alt: cover.alt } : undefined,
    type: "article"
  });
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();
  if (`/projects/${slug}` !== project.path) permanentRedirect(project.path);

  const { projects } = await getProjects();
  const others = projects.filter((item) => item.id !== project.id);
  const related = [...others.filter((item) => item.pillar === project.pillar), ...others.filter((item) => item.pillar !== project.pillar)].slice(0, 2);
  const solution = PAGE_SEO[SOLUTION_PAGE[project.pillar]].crumb;
  const [cover, ...photos] = project.images;
  const facts = [
    ["Khách hàng", project.client],
    ["Địa điểm", project.location],
    ["Lĩnh vực", PILLAR_LABELS[project.pillar]],
    ["Giá trị hợp đồng", project.value],
    ["Ngày ký hợp đồng", project.date]
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));

  return (
    <main id="content">
      <JsonLd nodes={articleNode({ title: `${project.name}: ${project.client}`, description: summary(project), path: project.path, image: cover?.url, modified: project.updatedAt }, absoluteUrl)} />
      <PageIntro crumbs={[PAGE_SEO.projects.crumb, { label: project.name, path: project.path }]} title={project.name} description={summary(project)} />

      <div className={`site-shell grid gap-8 pb-14 ${cover ? "lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-12" : ""}`}>
        {cover ? (
          <div className="media-frame aspect-[4/3]">
            <Image src={cover.url} alt={cover.alt} fill priority sizes="(min-width: 1024px) 65vw, 100vw" className="object-cover" />
          </div>
        ) : null}
        <div>
          <dl className={`grid gap-5 ${cover ? "" : "panel sm:grid-cols-2 lg:grid-cols-3"}`}>
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm font-semibold text-[var(--ink-muted)]">{label}</dt>
                <dd className={label === "Giá trị hợp đồng" ? "text-xl font-extrabold tabular-nums text-[var(--accent)]" : "mt-0.5"}>{value}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link className="button-primary" href="/contact">Gửi yêu cầu</Link>
            <Link className="text-link" href={solution.path}>{solution.label}<IconArrowRight size={18} stroke={2} aria-hidden="true" /></Link>
          </div>
        </div>
      </div>

      {photos.length ? (
        <section className="site-shell pb-16" aria-label="Ảnh công trình">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((photo) => (
              <figure key={photo.id}>
                <div className="media-frame aspect-[4/3]">
                  <Image src={photo.url} alt={photo.alt} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                </div>
                {photo.caption ? <figcaption className="mt-2 text-sm text-[var(--ink-muted)]">{photo.caption}</figcaption> : null}
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      {related.length ? (
        <section className="ps-section" data-tone="muted" aria-labelledby="related-projects">
          <div className="site-shell">
            <h2 id="related-projects" className="mb-8">Dự án khác</h2>
            <div className="grid gap-5 md:grid-cols-2">{related.map((item) => <ProjectCard project={item} headingLevel={3} key={item.id} />)}</div>
          </div>
        </section>
      ) : null}
    </main>
  );
}
