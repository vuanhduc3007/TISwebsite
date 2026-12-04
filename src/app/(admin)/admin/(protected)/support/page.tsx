import Link from "next/link";
import { MigrationPendingNotice } from "@/components/admin/migration-pending-notice";
import { getAdminSupportTopics } from "@/lib/admin/repository";

const categoryLabels = { solar: "Năng lượng mặt trời", wifi: "Mạng Wi-Fi" } as const;

export default async function SupportTopicsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const topics = await getAdminSupportTopics();
  return (
    <>
      <header className="admin-page-header"><div><p className="admin-eyebrow">Nội dung</p><h1>Bài hỗ trợ kỹ thuật</h1></div>{topics ? <Link className="admin-button admin-button-primary" href="/admin/support/new">Thêm bài</Link> : null}</header>
      {params.deleted ? <p className="admin-success" role="status">Đã xóa bài hỗ trợ.</p> : null}
      {topics === null ? <MigrationPendingNotice /> : (
        <>
          <p className="admin-help">Các bài này hiển thị ở trang <a href="/news" target="_blank" rel="noreferrer">Hỗ trợ kỹ thuật</a>. Bài ở trạng thái Bản nháp sẽ không hiển thị.</p>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Tiêu đề</th><th>Nhóm</th><th>Số bước</th><th>Thứ tự</th><th>Trạng thái</th><th></th></tr></thead>
              <tbody>
                {topics.map((topic) => (
                  <tr key={topic.id}>
                    <td>{topic.title}</td>
                    <td>{categoryLabels[topic.category]}</td>
                    <td>{topic.checks.length}</td>
                    <td>{topic.sort_order}</td>
                    <td><span className={`admin-status admin-status-${topic.status}`}>{topic.status}</span></td>
                    <td><Link href={`/admin/support/${topic.id}/edit`}>Sửa</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
