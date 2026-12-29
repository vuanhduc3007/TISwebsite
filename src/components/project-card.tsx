import Image from "next/image";
import Link from "next/link";
import { PILLAR_LABELS, type Project } from "@/lib/projects-contract";

type ProjectCardProps = { project: Project; size?: "large" | "normal" | "row"; headingLevel?: 2 | 3; priority?: boolean };

/** A project with a real photo leads with it; one without is a plain text card. */
export function ProjectCard({ project, size = "normal", headingLevel = 2, priority = false }: ProjectCardProps) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const cover = project.images[0];
  const facts = [project.location, project.date ? `Ký hợp đồng ${project.date}` : null].filter(Boolean).join(", ");
  const row = size === "row";
  return (
    <article className={`group relative flex h-full overflow-hidden rounded-[var(--radius-card)] border border-[var(--line)] bg-[var(--surface)] transition-colors hover:border-[var(--accent)] ${row ? "flex-col sm:flex-row" : "flex-col"}`}>
      {cover ? (
        <div className={`relative flex-none overflow-hidden bg-[var(--surface-muted)] ${row ? "aspect-[4/3] sm:aspect-auto sm:min-h-52 sm:w-[44%]" : size === "large" ? "aspect-[4/3] lg:aspect-auto lg:min-h-80 lg:flex-1" : "aspect-[4/3]"}`}>
          <Image
            src={cover.url}
            alt={cover.alt}
            fill
            priority={priority}
            sizes={size === "large" ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 768px) 40vw, 100vw"}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
          />
        </div>
      ) : null}
      <div className={`flex flex-col p-5 md:p-6 ${cover && !row ? "" : "flex-1"}`}>
        <p className="text-sm font-semibold text-[var(--accent)]">{PILLAR_LABELS[project.pillar]}</p>
        <Heading className={`mt-1 ${size === "large" ? "text-2xl" : "text-lg"} font-bold leading-snug`}>
          <Link className="stretched-link" href={project.path}>{project.name}</Link>
        </Heading>
        <p className="mt-2 text-[var(--ink-muted)]">{project.client}</p>
        <p className="mt-1 text-sm text-[var(--ink-muted)]">{facts}</p>
        <p className="mt-auto pt-4 font-bold tabular-nums">{project.value}</p>
      </div>
    </article>
  );
}
