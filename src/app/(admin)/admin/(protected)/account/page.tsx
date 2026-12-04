import { changeOwnPasswordAction } from "@/app/(admin)/admin/actions/account";
import { PasswordChangeForm } from "@/components/admin/password-change-form";
import { requireAdmin } from "@/lib/admin/session";

export default async function AccountPage() {
  const user = await requireAdmin();
  return (
    <>
      <header className="admin-page-header"><div><p className="admin-eyebrow">Tài khoản của tôi</p><h1>Đổi mật khẩu</h1></div></header>
      <section className="admin-panel">
        <p>Đang đăng nhập: <strong>{user.email}</strong> ({user.role})</p>
        <PasswordChangeForm action={changeOwnPasswordAction} />
      </section>
    </>
  );
}
