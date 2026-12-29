"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { IconSearch } from "@tabler/icons-react";
import { ProductCard } from "@/components/product-card";
import type { ProductSummary } from "@/lib/products-contract";

const PAGE_SIZE = 24;

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/đ/g, "d").trim();
}

export type CatalogCategory = { label: string; path: string; count: number; current: boolean };

type ProductCatalogProps = {
  products: readonly ProductSummary[];
  categories: readonly CatalogCategory[];
  layout?: "comfortable" | "large";
};

export function ProductCatalog({ products, categories, layout = "comfortable" }: ProductCatalogProps) {
  const params = useSearchParams();
  const brand = params.get("hang") ?? "";
  const [search, setSearch] = useState(params.get("q") ?? "");
  const [visible, setVisible] = useState(PAGE_SIZE);

  // Filters live in the address, so a filtered list can be shared and Back
  // returns to it from a product page.
  function setParam(key: "q" | "hang", value: string) {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value); else next.delete(key);
    const query = next.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
    setVisible(PAGE_SIZE);
  }

  const brands = useMemo(() => [...new Set(products.flatMap((product) => product.brand ?? []))].sort((a, b) => a.localeCompare(b, "vi")), [products]);
  const matching = useMemo(() => {
    const words = normalize(search).split(/\s+/).filter(Boolean);
    return products.filter((product) => {
      if (brand && product.brand !== brand) return false;
      const haystack = normalize(`${product.title} ${product.brand ?? ""} ${product.category.name}`);
      return words.every((word) => haystack.includes(word));
    });
  }, [products, brand, search]);

  function reset() {
    setSearch("");
    window.history.replaceState(null, "", window.location.pathname);
    setVisible(PAGE_SIZE);
  }

  const grid = layout === "large" ? "sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4";
  const remaining = matching.length - visible;

  return (
    <section className="site-shell pb-16 md:pb-24">
      {categories.length ? (
        <nav className="chip-row" aria-label="Nhóm sản phẩm">
          {categories.map((category) => (
            <Link className="chip" href={category.path} aria-current={category.current ? "page" : undefined} key={category.path}>
              {category.label}<span className="ml-2 font-normal tabular-nums">{category.count}</span>
            </Link>
          ))}
        </nav>
      ) : null}

      <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_14rem]">
        <div className="field">
          <label htmlFor="product-search">Tìm sản phẩm</label>
          <div className="relative">
            <IconSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--ink-muted)]" size={20} stroke={1.8} aria-hidden="true" />
            <input className="control !pl-11" id="product-search" type="search" value={search} placeholder="Tên, mã hoặc hãng"
              onChange={(event) => { setSearch(event.target.value); setParam("q", event.target.value.trim()); }} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="product-brand">Hãng</label>
          <select className="control" id="product-brand" value={brand} onChange={(event) => setParam("hang", event.target.value)}>
            <option value="">Tất cả hãng</option>
            {brands.map((item) => <option value={item} key={item}>{item}</option>)}
          </select>
        </div>
      </div>

      <p className="mt-5 text-[var(--ink-muted)]" aria-live="polite">{matching.length} sản phẩm</p>

      {matching.length ? (
        <div className={`mt-3 grid gap-3 md:gap-5 ${grid}`}>
          {matching.slice(0, visible).map((product, index) => <ProductCard product={product} priority={index < 4} key={product.id} />)}
        </div>
      ) : (
        <div className="panel mt-4 max-w-2xl">
          <h2 className="text-xl">Không có sản phẩm phù hợp</h2>
          <p className="mt-2 text-[var(--ink-muted)]">Thử từ khóa ngắn hơn, hoặc gửi mã bạn cần để TIS kiểm tra nguồn hàng.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button className="button-secondary" type="button" onClick={reset}>Xóa bộ lọc</button>
            <Link className="button-primary" href="/contact">Gửi yêu cầu</Link>
          </div>
        </div>
      )}

      {remaining > 0 ? (
        <div className="mt-8 text-center">
          <button className="button-secondary" type="button" onClick={() => setVisible((count) => count + PAGE_SIZE)}>
            Xem thêm {Math.min(PAGE_SIZE, remaining)} sản phẩm
          </button>
        </div>
      ) : null}
    </section>
  );
}
