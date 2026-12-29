import type { ProjectImage, ProjectPillar } from "@/lib/projects-contract";

const FOLDER = "/images/projects";
const NETWORK = { url: `${FOLDER}/minh_hoa/mang_noi_bo.jpg`, caption: "Ảnh minh họa: hệ thống mạng nội bộ" };
const CAMERA = { url: `${FOLDER}/minh_hoa/camera_an_ninh.jpg`, caption: "Ảnh minh họa: camera an ninh ngoài trời" };
const SOLAR = { url: `${FOLDER}/hero_main.jpg`, caption: "Ảnh minh họa: hệ thống điện mặt trời" };
const PANEL = `${FOLDER}/tu_dien_phan_phoi.jpg`;

// Addresses stored in the database whose picture did not fit the project (one
// solar technician photo shared by the camera and network projects) or was too
// small. Sources and licences: public/images/projects/minh_hoa/README.md
const REPLACED = new Map([
  [`${FOLDER}/cam_an_ninh/1.jpg`, CAMERA.url],
  [`${FOLDER}/mang_am_thanh/1.jpg`, NETWORK.url],
  [`${FOLDER}/technician_solar.jpg`, SOLAR.url],
  [`${FOLDER}/electrical-panel-installation.jpg`, PANEL]
]);

const ILLUSTRATIONS = new Map([CAMERA, NETWORK, SOLAR].map((item) => [item.url, item.caption]));

const PLACEHOLDER: Record<ProjectPillar, { url: string; caption: string }> = {
  it: NETWORK, me: { url: PANEL, caption: "Ảnh minh họa: tủ điện phân phối" }, renewable: SOLAR
};

function isUnsafeSegment(segment: string) {
  return segment === "." || segment === ".." || segment.includes("\0");
}

/** Public URL of a project picture, or null when there is nothing safe to show. */
export function toProjectImageUrl(value: string | null | undefined): string | null {
  const rawValue = value?.trim();
  if (!rawValue) return null;
  if (/^https:\/\//i.test(rawValue)) return rawValue;
  if (/^[a-z][a-z0-9+.-]*:/i.test(rawValue)) return null;

  const segments = rawValue.replaceAll("\\", "/").split("/").filter(Boolean);
  if (!segments.length || segments.some(isUnsafeSegment)) return null;

  const path = segments[0] === "images" ? segments.join("/") : `images/projects/${segments.join("/")}`;
  const url = `/${path.split("/").map(encodeURIComponent).join("/")}`;
  return REPLACED.get(url) ?? url;
}

/** Caption of a picture that illustrates the field of work, not the project itself. */
export function illustrationCaption(url: string): string | undefined {
  return ILLUSTRATIONS.get(url);
}

export function resolveProjectImages(images: readonly ProjectImage[], pillar: ProjectPillar): readonly ProjectImage[] {
  if (images.length) return images;
  const { url, caption } = PLACEHOLDER[pillar];
  return [{ id: 0, url, alt: caption, caption }];
}

/** First picture that really shows the project, for search results and share cards. */
export function projectPhoto(images: readonly ProjectImage[]): ProjectImage | undefined {
  return images.find((image) => !ILLUSTRATIONS.has(image.url));
}

// Real photos, but not the first impression of a safe work site: they stay in
// the album and never lead a card.
const NOT_A_COVER = new Set([`${FOLDER}/cho_kim_tan/1.jpg`]);

export function coverFirst<T extends { url: string }>(images: readonly T[]): T[] {
  return [...images.filter((image) => !NOT_A_COVER.has(image.url)), ...images.filter((image) => NOT_A_COVER.has(image.url))];
}
