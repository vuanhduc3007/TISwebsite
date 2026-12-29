import "server-only";

import { cache } from "react";
import type { RowDataPacket } from "mysql2";
import { featuredProjects } from "@/content/projects-data";
import { DatabaseConfigurationError, getDatabasePool } from "@/lib/db";
import { formatProjectCalendarDate } from "@/lib/calendar-date";
import { coverFirst, illustrationCaption, toProjectImageUrl } from "@/lib/project-image";
import type { Project, ProjectImage } from "@/lib/projects-contract";
import { idFromSlug, projectPath } from "@/lib/seo/urls";

type ProjectRow = RowDataPacket & {
  id: number;
  name: string;
  client: string;
  pillar: "it" | "me" | "renewable";
  location: string | null;
  contract_value_vnd: number;
  contract_date: string | null;
  date_display: string | null;
  is_highlight: number;
  updated_at: Date | string | null;
};

type ProjectImageRow = RowDataPacket & {
  id: number;
  project_id: number;
  image_url: string;
  caption: string | null;
  sort_order: number;
};

const LIST_PROJECTS_QUERY = `
  SELECT
    id,
    name,
    client,
    pillar,
    location,
    contract_value_vnd,
    contract_date,
    date_display,
    is_highlight,
    updated_at
  FROM projects
  WHERE status = 'published' AND deleted_at IS NULL
  ORDER BY sort_order ASC, contract_value_vnd DESC, id DESC
`;

const LIST_PROJECT_IMAGES_QUERY = `
  SELECT
    pi.id,
    pi.project_id,
    pi.image_url,
    pi.caption,
    pi.sort_order
  FROM project_images AS pi
  INNER JOIN projects AS p ON p.id = pi.project_id
  WHERE p.status = 'published' AND p.deleted_at IS NULL
  ORDER BY pi.project_id ASC, pi.sort_order ASC, pi.id ASC
`;

function formatContractValue(value: number) {
  if (!Number.isFinite(value) || value <= 0) {
    return "Liên hệ";
  }

  return `${new Intl.NumberFormat("vi-VN").format(value)} VNĐ`;
}

function mapImageRow(row: ProjectImageRow, projectName: string): ProjectImage | null {
  const url = toProjectImageUrl(row.image_url);
  if (!url) return null;
  const illustration = illustrationCaption(url);
  if (illustration) return { id: row.id, url, alt: illustration, caption: illustration };
  const caption = row.caption?.trim();
  return { id: row.id, url, alt: caption ? `${projectName}: ${caption}` : projectName, caption: caption || undefined };
}

function mapProjectRow(row: ProjectRow, images: ProjectImage[]): Project {
  const valueNumber = Number(row.contract_value_vnd) || 0;
  const name = row.name.trim();
  const client = row.client.trim();
  const updated = row.updated_at ? new Date(row.updated_at) : null;
  return {
    id: row.id,
    path: projectPath({ id: row.id, name, client }),
    name,
    client,
    pillar: row.pillar,
    location: row.location?.trim() || undefined,
    valueNumber,
    value: formatContractValue(valueNumber),
    date: formatProjectCalendarDate(row.contract_date, row.date_display),
    isHighlight: Boolean(row.is_highlight),
    images: coverFirst(images),
    updatedAt: updated && !Number.isNaN(updated.getTime()) ? updated.toISOString() : null
  };
}

function mapStaticProjects(): Project[] {
  return featuredProjects.map((project, index) => ({
    id: index + 1,
    path: projectPath({ id: index + 1, name: project.name, client: project.client }),
    name: project.name,
    client: project.client,
    pillar: project.pillar,
    location: project.location,
    valueNumber: project.valueNumber,
    value: project.value,
    date: project.date,
    isHighlight: project.valueNumber === 22186327987,
    images: (project.images ?? (project.image ? [project.image] : [])).flatMap((path, imageIndex) => {
      const url = toProjectImageUrl(path);
      return url ? [{ id: index * 100 + imageIndex, url, alt: illustrationCaption(url) ?? project.name, caption: illustrationCaption(url) }] : [];
    }),
    updatedAt: null
  }));
}

async function queryProjectsFromDatabase() {
  const database = getDatabasePool();
  const [projectRows] = await database.query<ProjectRow[]>(LIST_PROJECTS_QUERY);

  if (!projectRows.length) {
    return [];
  }

  const [imageRows] = await database.query<ProjectImageRow[]>(LIST_PROJECT_IMAGES_QUERY);
  const imagesByProject = new Map<number, ProjectImageRow[]>();

  for (const row of imageRows) {
    const bucket = imagesByProject.get(row.project_id) ?? [];
    bucket.push(row);
    imagesByProject.set(row.project_id, bucket);
  }

  return projectRows.map((row) => {
    const imageRowsForProject = imagesByProject.get(row.id) ?? [];
    const images = imageRowsForProject.flatMap((imageRow) => mapImageRow(imageRow, row.name.trim()) ?? []);
    return mapProjectRow(row, images);
  });
}

export const getProjects = cache(async (): Promise<{ projects: Project[]; usedFallback: boolean; errorMessage?: string }> => {
  try {
    const projects = await queryProjectsFromDatabase();
    return { projects, usedFallback: false };
  } catch (error) {
    if (process.env.NODE_ENV !== "production" && process.env.PROJECTS_STATIC_FALLBACK === "true") {
      return { projects: mapStaticProjects(), usedFallback: true };
    }
    return { projects: [], usedFallback: false, errorMessage: getProjectRepositoryErrorMessage(error) };
  }
});

/** Any address ending in the project id resolves; the page redirects to `path`. */
export async function getProjectBySlug(slug: string) {
  const id = idFromSlug(slug);
  if (id === null) return null;
  const { projects, errorMessage } = await getProjects();
  if (errorMessage) throw new Error("PROJECTS_UNAVAILABLE");
  const project = projects.find((item) => item.id === id);
  const firstWord = (value: string) => value.split("-")[0];
  return project && firstWord(slug) === firstWord(project.path.replace("/projects/", "")) ? project : null;
}

export function getProjectRepositoryErrorMessage(error: unknown) {
  console.error("[projects] database read failed", { code: (error as { code?: unknown })?.code ?? (error as Error)?.name });
  return error instanceof DatabaseConfigurationError
    ? "Danh sách dự án chưa sẵn sàng. Vui lòng gọi hotline để được tư vấn."
    : "Danh sách dự án đang tạm gián đoạn. Vui lòng thử lại sau ít phút.";
}
