import Image from "next/image";
import Link from "next/link";
import type { ProductSummary } from "@/lib/products-contract";

export function ProductCard({ product, priority = false, headingLevel = 2 }: { product: ProductSummary; priority?: boolean; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <article className="product-card">
      <div className="product-image">
        <Image src={product.image} alt={product.imageAlt} fill priority={priority} sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw" className="object-contain p-3" />
      </div>
      <div className="flex flex-1 flex-col p-4">
        {product.brand ? <p className="text-sm font-semibold text-[var(--ink-muted)]">{product.brand}</p> : null}
        <Heading className="mt-0.5 line-clamp-3 text-base font-semibold leading-snug">
          <Link className="stretched-link" href={product.path}>{product.title}</Link>
        </Heading>
        <p className="mt-auto pt-3 font-bold text-[var(--accent)]">{product.price}</p>
      </div>
    </article>
  );
}
