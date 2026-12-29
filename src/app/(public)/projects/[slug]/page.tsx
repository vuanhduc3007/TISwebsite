import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { AboutBlueprintHero } from "@/components/about-blueprint-hero";
import { ContactFieldNote } from "@/components/contact-field-note";
import { JsonLd } from "@/components/json-ld";
import { CategoryBadge, ProjectCard, ProjectDetails, ProjectMedia } from "@/components/projects-grid";
import { projectPhoto } from "@/lib/project-image";
import type { Project, ProjectPillar } from "@/lib/projects-contract";
import { getProjectBySlug, getProjects } from "@/lib/projects-repository";
import { articleNode } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { PAGE_SEO } from "@/lib/seo/pages";
import { absoluteUrl } from "@/lib/seo/urls";
import { getCompanyInfo } from "@/lib/site-content-repository";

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
  const cover = projectPhoto(project.images);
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

  const [{ projects }, company] = await Promise.all([getProjects(), getCompanyInfo()]);
  const others = projects.filter((item) => item.id !== project.id);
  const related = [...others.filter((item) => item.pillar === project.pillar), ...others.filter((item) => item.pillar !== project.pillar)].slice(0, 2);
  const solution = PAGE_SEO[SOLUTION_PAGE[project.pillar]].crumb;

  return (
    <main id="content">
      <JsonLd nodes={articleNode({ title: `${project.name}: ${project.client}`, description: summary(project), path: project.path, image: projectPhoto(project.images)?.url, modified: project.updatedAt }, absoluteUrl)} />
      <AboutBlueprintHero
        crumbs={[PAGE_SEO.projects.crumb, { label: project.name, path: project.path }]}
        titleId="project-title" eyebrow="// Dự án" title={project.name} description={summary(project)} signature="" metrics={[]}
      />

      <section className="site-shell section-space pt-10" aria-label="Thông tin dự án">
        <div className="content-panel flex flex-col gap-8 lg:flex-row lg:gap-12">
          <ProjectMedia pillar={project.pillar} images={project.images} layout="featured" priority />
          <div className="flex flex-1 flex-col items-start gap-6">
            <CategoryBadge pillar={project.pillar} />
            <ProjectDetails project={project} />
            <div className="w-full border-t border-[var(--line)] pt-5">
              <span className="block text-xs font-medium uppercase tracking-wider text-[var(--ink-muted)]">Giá trị hợp đồng</span>
              <strong className="text-2xl font-bold text-[var(--accent-text)]">{project.value}</strong>
            </div>
            <div className="mt-auto flex flex-wrap gap-3">
              <Link className="button-primary" href="/contact">Gửi yêu cầu tư vấn</Link>
              <Link className="button-secondary" href={solution.path}>{solution.label}</Link>
            </div>
          </div>
        </div>
      </section>

      {related.length ? (
        <section className="site-shell section-space pt-0" aria-labelledby="related-projects">
          <h2 id="related-projects" className="block-heading">Dự án khác</h2>
          <div className="grid grid-cols-1 gap-x-6 gap-y-8 md:grid-cols-2">{related.map((item) => <ProjectCard project={item} headingLevel={3} key={item.id} />)}</div>
        </section>
      ) : null}

      <ContactFieldNote
        id="contact" label="Liên hệ tư vấn" eyebrow="Bước tiếp theo" title="Bạn có công trình tương tự?"
        description="Chia sẻ loại công trình và nhu cầu sử dụng, kỹ thuật viên sẽ gợi ý phương án phù hợp."
        image="/images/projects/bess_facility.jpg" hotline={company.hotline} hotlineLabel="Hotline tư vấn"
        hotlineNote="Trao đổi trực tiếp để bắt đầu từ đúng bài toán của công trình."
        buttonLabel="Gửi yêu cầu trực tuyến" buttonHref="/contact"
      />
    </main>
  );
}
