import Link from "next/link";
import { telHref } from "@/lib/company-settings-contract";
import { getCompanyInfo } from "@/lib/site-content-repository";

export async function SupportHelp() {
  const company = await getCompanyInfo();
  return (
    <section className="ps-section" data-tone="accent" data-spacing="compact" aria-labelledby="support-help">
      <div className="site-shell flex flex-col gap-7 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <h2 id="support-help">Đã kiểm tra mà vẫn còn lỗi?</h2>
          <p className="mt-3 text-[var(--ink-muted)]">Gọi hotline hoặc gửi mô tả, kèm ảnh mã lỗi khi kỹ thuật viên liên hệ lại.</p>
        </div>
        <div className="flex flex-wrap items-center gap-6">
          <a className="whitespace-nowrap text-2xl font-extrabold tabular-nums hover:underline" href={telHref(company.hotline)}>{company.hotline}</a>
          <Link className="button-primary" href="/contact">Gửi yêu cầu</Link>
        </div>
      </div>
    </section>
  );
}
