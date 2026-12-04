import Link from "next/link";
import { AUDIT_PAGE_SIZE, getAuditFilterOptions, getAuditLogs } from "@/lib/admin/repository";
import { requireAdmin } from "@/lib/admin/session";

type SearchParams = Record<string, string | string[] | undefined>;

function single(value: string | string[] | undefined, maxLength = 191) {
  const text = (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
  return text.slice(0, maxLength);
}

function dateParam(value: string | string[] | undefined) {
  const text = single(value, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(text) ? text : "";
}

const dateFormat = new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "medium", timeZone: "Asia/Ho_Chi_Minh" });

export default async function AuditLogsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await requireAdmin(["owner"]);
  const params = await searchParams;
  const options = await getAuditFilterOptions();
  const action = options.actions.includes(single(params.action)) ? single(params.action) : "";
  const resourceType = options.resourceTypes.includes(single(params.resource)) ? single(params.resource) : "";
  const actor = single(params.actor);
  const from = dateParam(params.from);
  const to = dateParam(params.to);
  const requestedPage = Number.parseInt(single(params.page, 6), 10);
  const { logs, total, page } = await getAuditLogs({ action, resourceType, actor, from, to, page: Number.isFinite(requestedPage) ? requestedPage : 1 });
  const pageCount = Math.max(1, Math.ceil(total / AUDIT_PAGE_SIZE));
  const pageHref = (target: number) => {
    const query = new URLSearchParams();
    if (action) query.set("action", action);
    if (resourceType) query.set("resource", resourceType);
    if (actor) query.set("actor", actor);
    if (from) query.set("from", from);
    if (to) query.set("to", to);
    query.set("page", String(target));
    return `/admin/audit-logs?${query.toString()}`;
  };

  return (
    <>
      <header className="admin-page-header"><div><p className="admin-eyebrow">An toàn vận hành</p><h1>Nhật ký quản trị</h1></div></header>
      <form className="admin-filters admin-filters-wrap" method="get">
        <select name="action" defaultValue={action} aria-label="Hành động"><option value="">Tất cả hành động</option>{options.actions.map((item) => <option key={item} value={item}>{item}</option>)}</select>
        <select name="resource" defaultValue={resourceType} aria-label="Tài nguyên"><option value="">Tất cả tài nguyên</option>{options.resourceTypes.map((item) => <option key={item} value={item}>{item}</option>)}</select>
        <input name="actor" type="search" defaultValue={actor} placeholder="Email người thực hiện" maxLength={191} />
        <label className="admin-inline-label"><span>Từ</span><input name="from" type="date" defaultValue={from} /></label>
        <label className="admin-inline-label"><span>Đến</span><input name="to" type="date" defaultValue={to} /></label>
        <button className="admin-button" type="submit">Lọc</button>
        <Link className="admin-button" href="/admin/audit-logs">Xóa lọc</Link>
      </form>
      <p className="admin-result-count">{total} bản ghi · trang {page}/{pageCount}</p>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>Thời gian</th><th>Người thực hiện</th><th>Hành động</th><th>Tài nguyên</th><th>Chi tiết</th></tr></thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id}>
                <td>{dateFormat.format(new Date(log.created_at))}</td>
                <td>{log.actor_email ?? "Hệ thống"}</td>
                <td>{log.action}</td>
                <td>{log.resource_type}{log.resource_id ? ` #${log.resource_id}` : ""}</td>
                <td><code>{log.details ? JSON.stringify(log.details) : "—"}</code></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {pageCount > 1 ? (
        <nav className="admin-pagination" aria-label="Phân trang nhật ký">
          {page > 1 ? <Link className="admin-button" href={pageHref(page - 1)}>← Trang trước</Link> : null}
          {page < pageCount ? <Link className="admin-button" href={pageHref(page + 1)}>Trang sau →</Link> : null}
        </nav>
      ) : null}
    </>
  );
}
