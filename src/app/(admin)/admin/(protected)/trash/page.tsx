import { hardDeleteProductAction, restoreProductAction } from "@/app/(admin)/admin/actions/products";
import { hardDeleteProjectAction, restoreProjectAction } from "@/app/(admin)/admin/actions/projects";
import { getTrashedProducts, getTrashedProjects, type TrashedItem } from "@/lib/admin/repository";
import { requireAdmin } from "@/lib/admin/session";

const dateFormat = new Intl.DateTimeFormat("vi-VN", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Ho_Chi_Minh" });

function TrashTable({ items, restore, hardDelete, isOwner, empty }: {
  items: TrashedItem[];
  restore: (id: number) => Promise<void>;
  hardDelete: (id: number, returnTo?: unknown) => Promise<void>;
  isOwner: boolean;
  empty: string;
}) {
  if (!items.length) return <p className="admin-help">{empty}</p>;
  return (
    <div className="admin-table-wrap">
      <table className="admin-table">
        <thead><tr><th>Tên</th><th>Chi tiết</th><th>Xóa lúc</th><th>Thao tác</th></tr></thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              <td>{item.name}</td>
              <td>{item.detail}</td>
              <td>{dateFormat.format(new Date(item.deleted_at))}</td>
              <td>
                <div className="admin-row-actions">
                  <form action={restore.bind(null, item.id)}><button className="admin-button" type="submit">Khôi phục</button></form>
                  {isOwner ? <form action={hardDelete.bind(null, item.id, "trash")}><button className="admin-button admin-button-danger" type="submit">Xóa vĩnh viễn</button></form> : null}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function TrashPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireAdmin();
  const params = await searchParams;
  const [products, projects] = await Promise.all([getTrashedProducts(), getTrashedProjects()]);
  const isOwner = user.role === "owner";
  return (
    <>
      <header className="admin-page-header"><div><p className="admin-eyebrow">Nội dung</p><h1>Thùng rác</h1></div></header>
      {params.restored ? <p className="admin-success" role="status">Đã khôi phục. Mục được khôi phục ở trạng thái Bản nháp — hãy kiểm tra rồi xuất bản lại.</p> : null}
      {params.deleted ? <p className="admin-success" role="status">Đã xóa vĩnh viễn.</p> : null}
      <section className="admin-panel">
        <h2>Sản phẩm ({products.length})</h2>
        <TrashTable items={products} restore={restoreProductAction} hardDelete={hardDeleteProductAction} isOwner={isOwner} empty="Không có sản phẩm nào trong thùng rác." />
      </section>
      <section className="admin-panel">
        <h2>Dự án ({projects.length})</h2>
        <TrashTable items={projects} restore={restoreProjectAction} hardDelete={hardDeleteProjectAction} isOwner={isOwner} empty="Không có dự án nào trong thùng rác." />
      </section>
    </>
  );
}
