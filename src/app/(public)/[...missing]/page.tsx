import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { title: "Không tìm thấy trang", robots: { index: false } };

// Unknown addresses reach this route so the 404 page keeps the site header,
// footer and theme. notFound() makes the response status 404.
export default function MissingPage() {
  notFound();
}
