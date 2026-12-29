"use client";

import { useState } from "react";
import { ProjectCard } from "@/components/project-card";
import { PILLAR_LABELS, type Project, type ProjectPillar } from "@/lib/projects-contract";

const PILLARS: readonly ProjectPillar[] = ["renewable", "it", "me"];

export function ProjectsGrid({ projects, columns = 2 }: { projects: readonly Project[]; columns?: 2 | 3 }) {
  const [pillar, setPillar] = useState<ProjectPillar | null>(null);
  const shown = projects.filter((project) => !pillar || project.pillar === pillar);
  const withPhoto = shown.filter((project) => project.images.length);
  const textOnly = shown.filter((project) => !project.images.length);
  const available = PILLARS.filter((key) => projects.some((project) => project.pillar === key));

  if (!projects.length) return <p className="site-shell pb-16 text-[var(--ink-muted)]">Danh sách dự án đang được cập nhật.</p>;

  return (
    <section className="site-shell pb-16 md:pb-24" aria-label="Danh sách dự án">
      {available.length > 1 ? (
        <div className="chip-row" role="group" aria-label="Lọc theo lĩnh vực">
          <button className="chip" type="button" aria-pressed={!pillar} onClick={() => setPillar(null)}>Tất cả</button>
          {available.map((key) => (
            <button className="chip" type="button" aria-pressed={pillar === key} onClick={() => setPillar(key)} key={key}>{PILLAR_LABELS[key]}</button>
          ))}
        </div>
      ) : null}
      {withPhoto.length ? (
        <div className={`mt-6 grid gap-5 md:grid-cols-2 ${columns === 3 ? "xl:grid-cols-3" : ""}`}>
          {withPhoto.map((project, index) => <ProjectCard key={project.id} project={project} priority={index < 2} />)}
        </div>
      ) : null}
      {textOnly.length ? (
        <div className={`${withPhoto.length ? "mt-5" : "mt-6"} grid gap-5 md:grid-cols-2 lg:grid-cols-3`}>
          {textOnly.map((project) => <ProjectCard key={project.id} project={project} />)}
        </div>
      ) : null}
    </section>
  );
}
