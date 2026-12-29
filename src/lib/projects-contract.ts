export type ProjectPillar = "it" | "me" | "renewable";

export type ProjectImage = {
  id: number;
  url: string;
  alt: string;
  caption?: string;
};

export const PILLAR_LABELS: Record<ProjectPillar, string> = {
  renewable: "Năng lượng tái tạo",
  it: "Công nghệ thông tin",
  me: "Cơ điện và HVAC"
};

export type Project = {
  id: number;
  /** Canonical public address. */
  path: string;
  name: string;
  client: string;
  pillar: ProjectPillar;
  location?: string;
  valueNumber: number;
  value: string;
  date: string;
  isHighlight: boolean;
  /** Real photos only; empty means the project is shown as a text card. */
  images: ProjectImage[];
  updatedAt: string | null;
};
