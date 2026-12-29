// Stock pictures that were once attached to projects they do not show. The
// project is presented as a text card until a real photo is uploaded in Admin.
const ILLUSTRATIVE_IMAGES = new Set([
  "/images/projects/cam_an_ninh/1.jpg",
  "/images/projects/mang_am_thanh/1.jpg",
  "/images/projects/electrical-panel-installation.jpg",
  "/images/projects/hero_main.jpg",
  "/images/projects/bess_facility.jpg",
  "/images/projects/technician_solar.jpg"
]);

function isUnsafeSegment(segment: string) {
  return segment === "." || segment === ".." || segment.includes("\0");
}

/** Public URL of a real project photo, or null when there is nothing safe to show. */
export function toProjectImageUrl(value: string | null | undefined): string | null {
  const rawValue = value?.trim();
  if (!rawValue) return null;
  if (/^https:\/\//i.test(rawValue)) return rawValue;
  if (/^[a-z][a-z0-9+.-]*:/i.test(rawValue)) return null;

  const segments = rawValue.replaceAll("\\", "/").split("/").filter(Boolean);
  if (!segments.length || segments.some(isUnsafeSegment)) return null;

  const path = segments[0] === "images" ? segments.join("/") : `images/projects/${segments.join("/")}`;
  const url = `/${path.split("/").map(encodeURIComponent).join("/")}`;
  return ILLUSTRATIVE_IMAGES.has(url) ? null : url;
}

// Real photos, but not the first impression of a safe work site: they stay in
// the album and never lead a card.
const NOT_A_COVER = new Set(["/images/projects/cho_kim_tan/1.jpg"]);

export function coverFirst<T extends { url: string }>(images: readonly T[]): T[] {
  return [...images.filter((image) => !NOT_A_COVER.has(image.url)), ...images.filter((image) => NOT_A_COVER.has(image.url))];
}
