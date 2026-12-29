import Link from "next/link";

export function ProductCatalogState({ title, message }: { title: string; message: string }) {
  return (
    <section className="site-shell pb-20" role="status">
      <div className="panel max-w-2xl">
        <h2 className="text-2xl">{title}</h2>
        <p className="mt-2 text-[var(--ink-muted)]">{message}</p>
        <Link className="button-primary mt-5" href="/contact">Gửi yêu cầu</Link>
      </div>
    </section>
  );
}
