import { serializeJsonLd, type JsonLdNode } from "@/lib/seo/json-ld";

export function JsonLd({ nodes }: { nodes: JsonLdNode | readonly JsonLdNode[] }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(nodes) }} />;
}
