import type { Metadata } from "next";
import { absoluteUrl, metaDescription } from "@/lib/seo/urls";

export const SITE_NAME = "TIS Solar";
const DEFAULT_SHARE_IMAGE = { url: "/brand/share.jpg", width: 1200, height: 630, alt: "Điện mặt trời mái nhà do Công ty TIS thi công" };

type PageMetadataInput = {
  title: string;
  description: string;
  path: string;
  /** Skip the "| TIS" suffix, for titles that already name the company. */
  absoluteTitle?: boolean;
  image?: { url: string; alt: string };
  type?: "website" | "article";
  noindex?: boolean;
};

// Every public page goes through here so title, description, canonical address
// and share card always agree with each other.
export function pageMetadata({ title, description, path, absoluteTitle, image, type = "website", noindex }: PageMetadataInput): Metadata {
  const summary = metaDescription(description);
  const images = [image ?? DEFAULT_SHARE_IMAGE].map((item) => ({ ...item, url: absoluteUrl(item.url) }));
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description: summary,
    alternates: { canonical: path },
    openGraph: { type, locale: "vi_VN", siteName: SITE_NAME, title, description: summary, url: path, images },
    twitter: { card: "summary_large_image", title, description: summary, images: images.map((item) => item.url) },
    ...(noindex ? { robots: { index: false, follow: true } } : {})
  };
}
