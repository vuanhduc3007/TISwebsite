import type { Metadata } from "next";
import { PageSections } from "@/components/page-sections/page-sections";
import { ProjectsGrid } from "@/components/projects-grid";
import { getPageLayout } from "@/lib/page-builder/repository";
import { getProjects } from "@/lib/projects-repository";

export const metadata: Metadata = {
  title: "Dự án"
};

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function ProjectsPage() {
  const { projects, usedFallback, errorMessage } = await getProjects();

  return (
    <PageSections
      document={await getPageLayout("projects")}
      slots={{
        projectsGrid: (section) => (
          <>
            {usedFallback ? (
              <p className="site-shell pt-2 text-sm text-[var(--ink-muted)]">
                Đang dùng dữ liệu mẫu dành cho môi trường phát triển.
              </p>
            ) : null}
            {errorMessage ? <p className="site-shell pt-4 text-sm text-red-700" role="alert">{errorMessage}</p> : null}
            <ProjectsGrid projects={projects} columns={section.variant === "three-columns" ? 3 : 2} />
          </>
        )
      }}
    />
  );
}
