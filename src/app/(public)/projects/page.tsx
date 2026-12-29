import { PageSections } from "@/components/page-sections/page-sections";
import { ProjectsGrid } from "@/components/projects-grid";
import { getPageLayout } from "@/lib/page-builder/repository";
import { getProjects } from "@/lib/projects-repository";
import { layoutPageMetadata } from "@/lib/seo/pages";

export const metadata = layoutPageMetadata("projects");
export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const [document, { projects, usedFallback, errorMessage }] = await Promise.all([getPageLayout("projects"), getProjects()]);
  return (
    <PageSections
      page="projects"
      document={document}
      slots={{
        projectsGrid: (section) => errorMessage ? <p className="site-shell pb-16" role="alert">{errorMessage}</p> : (
          <>
            {usedFallback ? <p className="site-shell pb-4 text-sm text-[var(--ink-muted)]">Đang dùng dữ liệu mẫu dành cho môi trường phát triển.</p> : null}
            <ProjectsGrid projects={projects} columns={section.variant === "three-columns" ? 3 : 2} />
          </>
        )
      }}
    />
  );
}
