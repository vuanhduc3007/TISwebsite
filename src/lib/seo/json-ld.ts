// schema.org builders. Values must match what the visitor sees on the page:
// never add a rating, price or claim here that the page does not show.
// Only type imports, so the module also runs in the Node test runner.
import type { CompanyInfo } from "../company-settings-contract";

export type JsonLdNode = Record<string, unknown>;

type AbsoluteUrl = (path: string) => string;

/** "<" is escaped so stored text can never close the script element. */
export function serializeJsonLd(nodes: JsonLdNode | readonly JsonLdNode[]) {
  const graph = Array.isArray(nodes) ? nodes : [nodes];
  return JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
}

export function isoDateFromVietnamese(value: string) {
  const match = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(value.trim());
  return match ? `${match[3]}-${match[2].padStart(2, "0")}-${match[1].padStart(2, "0")}` : undefined;
}

export function internationalPhone(value: string) {
  const digits = value.replace(/[^0-9+]/g, "");
  return digits.startsWith("0") ? `+84${digits.slice(1)}` : digits;
}

function postalAddress(address: string) {
  const parts = address.split(",").map((part) => part.trim()).filter(Boolean);
  const region = parts.length > 1 ? parts[parts.length - 1] : undefined;
  return {
    "@type": "PostalAddress",
    streetAddress: region ? parts.slice(0, -1).join(", ") : address,
    ...(region ? { addressRegion: region } : {}),
    addressCountry: "VN"
  };
}

export const organizationId = (url: AbsoluteUrl) => `${url("/")}#organization`;

export function organizationNode(company: CompanyInfo, url: AbsoluteUrl): JsonLdNode {
  return {
    "@type": ["Organization", "LocalBusiness"],
    "@id": organizationId(url),
    name: company.name,
    alternateName: ["TIS", "TIS Solar"],
    legalName: company.legalNameVN.replace(/\u00a0/g, " "),
    url: url("/"),
    logo: url("/brand/tis-logo-v2.png"),
    image: url("/brand/share.jpg"),
    telephone: internationalPhone(company.hotline),
    email: company.email,
    taxID: company.taxCode,
    ...(isoDateFromVietnamese(company.established) ? { foundingDate: isoDateFromVietnamese(company.established) } : {}),
    address: postalAddress(company.hq.address),
    location: { "@type": "Place", name: company.office.label, address: postalAddress(company.office.address) },
    areaServed: { "@type": "Country", name: "Việt Nam" },
    knowsAbout: ["Điện mặt trời mái nhà", "Hệ thống lưu trữ năng lượng BESS", "Hệ thống cơ điện", "Hạ tầng công nghệ thông tin"]
  };
}

export function websiteNode(url: AbsoluteUrl): JsonLdNode {
  return {
    "@type": "WebSite",
    "@id": `${url("/")}#website`,
    url: url("/"),
    name: "TIS Solar",
    inLanguage: "vi-VN",
    publisher: { "@id": organizationId(url) }
  };
}

export type Crumb = { label: string; path: string };

export function breadcrumbNode(crumbs: readonly Crumb[], url: AbsoluteUrl): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem", position: index + 1, name: crumb.label, item: url(crumb.path)
    }))
  };
}

export function faqNode(items: readonly { question: string; answer: string }[]): JsonLdNode {
  return {
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer }
    }))
  };
}

export function serviceNode(input: { name: string; description: string; path: string }, url: AbsoluteUrl): JsonLdNode {
  return {
    "@type": "Service",
    name: input.name,
    serviceType: input.name,
    description: input.description,
    url: url(input.path),
    areaServed: { "@type": "Country", name: "Việt Nam" },
    provider: { "@id": organizationId(url) }
  };
}

export function productNode(product: {
  title: string; path: string; image: string; brand: string | null; categoryName: string;
  description: string; priceAmount: number | null; model?: string | null;
  specifications: readonly { label: string; value: string }[];
}, url: AbsoluteUrl): JsonLdNode {
  return {
    "@type": "Product",
    name: product.title,
    url: url(product.path),
    image: url(product.image),
    description: product.description,
    category: product.categoryName,
    ...(product.brand ? { brand: { "@type": "Brand", name: product.brand } } : {}),
    ...(product.model ? { model: product.model } : {}),
    ...(product.specifications.length ? {
      additionalProperty: product.specifications.map((item) => ({ "@type": "PropertyValue", name: item.label, value: item.value }))
    } : {}),
    // A price is published only when the page itself shows that price.
    ...(product.priceAmount ? {
      offers: {
        "@type": "Offer",
        price: product.priceAmount,
        priceCurrency: "VND",
        url: url(product.path),
        seller: { "@id": organizationId(url) }
      }
    } : {})
  };
}

export function itemListNode(items: readonly Crumb[], url: AbsoluteUrl): JsonLdNode {
  return {
    "@type": "ItemList",
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.label, url: url(item.path) }))
  };
}

export function articleNode(input: {
  title: string; description: string; path: string; image?: string; modified?: string | null; published?: string | null;
}, url: AbsoluteUrl): JsonLdNode {
  return {
    "@type": "Article",
    headline: input.title,
    description: input.description,
    url: url(input.path),
    mainEntityOfPage: url(input.path),
    inLanguage: "vi-VN",
    image: url(input.image ?? "/brand/share.jpg"),
    ...(input.published ? { datePublished: input.published } : {}),
    ...(input.modified ? { dateModified: input.modified } : {}),
    author: { "@id": organizationId(url) },
    publisher: { "@id": organizationId(url) }
  };
}
