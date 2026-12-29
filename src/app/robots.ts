import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo/urls";

// One rule for everyone: search engines and AI assistants (GPTBot,
// OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended...) may read every
// public page. Admin and API routes are not content.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] },
    sitemap: absoluteUrl("/sitemap.xml")
  };
}
