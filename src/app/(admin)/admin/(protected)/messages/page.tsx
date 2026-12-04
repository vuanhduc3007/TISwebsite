import Link from "next/link";
import { deleteContactMessageAction, setContactMessageStatusAction } from "@/app/(admin)/admin/actions/messages";
import { getContactMessages, type ContactMessageStatus } from "@/lib/admin/repository";
import { requireAdmin } from "@/lib/admin/session";
import { MigrationPendingNotice } from "@/components/admin/migration-pending-notice";

const statusLabels: Record<ContactMessageStatus, string> = { new: "Mới", read: "Đã xem", done: "Đã xử lý" };
const emailLabels = { pending: "Đang gửi", sent: "Đã gửi email", failed: "Chưa gửi được email" } as const;
const dateFormat = new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" });

export default async function MessagesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireAdmin();
  const params = await searchParams;
  const requested = Array.isArray(params.status) ? params.status[0] : params.status;
  const status = (["new", "read", "done"] as const).find((item) => item === requested) ?? "all";
  const inbox = await getContactMessages(status);
  return (
    <>
      <header className="admin-page-header"><div><p className="admin-eyebrow">Khách hàng</p><h1>Hộp thư liên hệ</h1></div></header>
      {inbox === null ? <MigrationPendingNotice /> : (
        <>
          <nav className="admin-filters admin-filters-wrap" aria-label="Lọc theo trạng thái">
            <Link className={`admin-button${status === "all" ? " admin-button-primary" : ""}`} href="/admin/messages">Tất cả</Link>
            {(["new", "read", "done"] as const).map((item) => (
              <Link key={item} className={`admin-button${status === item ? " admin-button-primary" : ""}`} href={`/admin/messages?status=${item}`}>{statusLabels[item]} ({inbox.totals[item]})</Link>
            ))}
          </nav>
          {inbox.messages.length === 0 ? <p className="admin-help">Chưa có tin nhắn nào.</p> : (
            <div className="admin-stack">
              {inbox.messages.map((message) => (
                <article className="admin-list-card admin-message" key={message.id} data-status={message.status}>
                  <header className="admin-message-header">
                    <strong>{message.name}</strong>
                    <a href={`tel:${message.phone.replace(/[^0-9+]/g, "")}`}>{message.phone}</a>
                    <span className={`admin-status admin-status-${message.status === "new" ? "draft" : "published"}`}>{statusLabels[message.status]}</span>
                    <small>{dateFormat.format(new Date(message.created_at))} · {emailLabels[message.email_status]}</small>
                  </header>
                  <p className="admin-message-body">{message.need}</p>
                  <div className="admin-row-actions">
                    {message.status !== "read" ? <form action={setContactMessageStatusAction.bind(null, message.id, "read")}><button className="admin-button" type="submit">Đánh dấu đã xem</button></form> : null}
                    {message.status !== "done" ? <form action={setContactMessageStatusAction.bind(null, message.id, "done")}><button className="admin-button" type="submit">Đã xử lý</button></form> : null}
                    {message.status !== "new" ? <form action={setContactMessageStatusAction.bind(null, message.id, "new")}><button className="admin-button" type="submit">Đánh dấu mới</button></form> : null}
                    {user.role === "owner" ? <form action={deleteContactMessageAction.bind(null, message.id)}><button className="admin-button admin-button-danger" type="submit">Xóa</button></form> : null}
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
