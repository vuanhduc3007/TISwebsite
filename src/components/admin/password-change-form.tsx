"use client";

import { useActionState } from "react";
import type { AccountActionState } from "@/app/(admin)/admin/actions/account";

type Action = (state: AccountActionState, formData: FormData) => Promise<AccountActionState>;

export function PasswordChangeForm({ action }: { action: Action }) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="admin-form">
      <label><span>Mật khẩu hiện tại *</span><input name="current_password" type="password" autoComplete="current-password" maxLength={256} required /></label>
      <label><span>Mật khẩu mới * (12–256 ký tự)</span><input name="new_password" type="password" autoComplete="new-password" minLength={12} maxLength={256} required /></label>
      <label><span>Nhập lại mật khẩu mới *</span><input name="confirm_password" type="password" autoComplete="new-password" minLength={12} maxLength={256} required /></label>
      <p className="admin-help">Sau khi đổi, mọi phiên đăng nhập của tài khoản này (kể cả phiên hiện tại) sẽ bị đăng xuất.</p>
      {state.error ? <p className="admin-error" role="alert">{state.error}</p> : null}
      <div className="admin-actions"><button className="admin-button admin-button-primary" type="submit" disabled={pending}>{pending ? "Đang lưu…" : "Đổi mật khẩu"}</button></div>
    </form>
  );
}
