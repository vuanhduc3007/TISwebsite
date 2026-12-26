import Link from "next/link";
import { MigrationPendingNotice } from "@/components/admin/migration-pending-notice";
import { requireAdmin } from "@/lib/admin/session";
import { LAYOUT_MIGRATION_VERSION } from "@/lib/admin/layout-migration";
import { getLayoutOverview, getLayoutTableReady } from "@/lib/page-builder/repository";
import { GLOBAL_CONFIG, isPageKey, PAGE_CONFIG, type LayoutKey } from "@/lib/page-builder/schema";

export const metadata = { title: "Giao diện trang" };

function formatDate(value: string | null) {
  return value ? new Date(value).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }) : null;
}

function describe(key: LayoutKey) {
  return isPageKey(key)
    ? { label: PAGE_CONFIG[key].label, detail: `Trang ${PAGE_CONFIG[key].path}`, path: PAGE_CONFIG[key].path }
    : { label: GLOBAL_CONFIG[key].label, detail: GLOBAL_CONFIG[key].description, path: "/" };
}

export default async function PagesOverview() {
  await requireAdmin(["owner"]);
  const ready = await getLayoutTableReady();
  const overview = ready ? await getLayoutOverview() : [];
  return (
    <>
      <header className="admin-page-header"><div><p className="admin-eyebrow">Giao diện</p><h1>Giao diện trang</h1></div></header>
      {!ready ? <MigrationPendingNotice version={LAYOUT_MIGRATION_VERSION} /> : (
        <>
          <p className="admin-help">Chỉnh nội dung, thứ tự khối, kiểu trình bày và màu sắc. Mọi thay đổi được lưu ở bản nháp, xem trước được, và chỉ hiện với khách sau khi bấm <strong>Xuất bản</strong>. Mỗi lần xuất bản đều lưu lại để khôi phục khi cần.</p>
          <div className="admin-layout-grid">
            {overview.map((item) => {
              const info = describe(item.key);
              return (
                <Link className="admin-layout-card" href={`/admin/pages/${item.key}`} key={item.key}>
                  <strong>{info.label}</strong>
                  <small>{info.detail}</small>
                  <span className="admin-row-actions">
                    {item.hasDraft ? <span className="admin-status admin-status-draft">Có bản nháp chưa xuất bản</span> : null}
                    {item.isCustomized
                      ? <span className="admin-status admin-status-published">Đã tuỳ chỉnh · {formatDate(item.publishedAt)}</span>
                      : <span className="admin-status">Thiết kế mặc định</span>}
                  </span>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}
