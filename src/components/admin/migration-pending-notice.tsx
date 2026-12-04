export function MigrationPendingNotice() {
  return (
    <section className="admin-panel">
      <h2>Chưa sẵn sàng</h2>
      <p>Chức năng này cần migration <code>002_admin_content</code> (tạo bảng mới trong database). Người quản trị kỹ thuật cần chạy migration theo hướng dẫn trong <code>ADMIN-CMS.md</code> rồi tải lại trang.</p>
    </section>
  );
}
