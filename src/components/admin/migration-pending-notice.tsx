export function MigrationPendingNotice({ version = "002_admin_content" }: { version?: string }) {
  return (
    <section className="admin-panel">
      <h2>Chưa sẵn sàng</h2>
      <p>Chức năng này cần migration <code>{version}</code> (tạo bảng mới trong database). Người quản trị kỹ thuật cần chạy migration theo hướng dẫn trong <code>ADMIN-CMS.md</code> rồi tải lại trang.</p>
    </section>
  );
}
