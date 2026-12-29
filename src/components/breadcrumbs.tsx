import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { breadcrumbNode, type Crumb } from "@/lib/seo/json-ld";
import { absoluteUrl } from "@/lib/seo/urls";

export function Breadcrumbs({ items }: { items: readonly Crumb[] }) {
  const crumbs = [{ label: "Trang chủ", path: "/" }, ...items];
  return (
    <nav className="breadcrumb" aria-label="Đường dẫn trang">
      <ol>
        {crumbs.map((crumb, index) => (
          <li key={crumb.path}>
            {index === crumbs.length - 1
              ? <span aria-current="page">{crumb.label}</span>
              : <Link href={crumb.path}>{crumb.label}</Link>}
          </li>
        ))}
      </ol>
      <JsonLd nodes={breadcrumbNode(crumbs, absoluteUrl)} />
    </nav>
  );
}
