"use client";

import { useActionState } from "react";
import type { SettingsActionState } from "@/app/(admin)/admin/actions/settings";

type Action = (state: SettingsActionState, formData: FormData) => Promise<SettingsActionState>;
type Field = { key: string; label: string; maxLength: number; value: string };

export function CompanySettingsForm({ action, fields }: { action: Action; fields: Field[] }) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="admin-form admin-form-wide">
      <div className="admin-form-grid">
        {fields.map((field) => (
          <label key={field.key}>
            <span>{field.label} *</span>
            {field.maxLength > 255
              ? <textarea name={field.key} rows={2} defaultValue={field.value} maxLength={field.maxLength} required />
              : <input name={field.key} type={field.key === "email" ? "email" : "text"} defaultValue={field.value} maxLength={field.maxLength} required />}
          </label>
        ))}
      </div>
      <p className="admin-help">Thông tin này hiển thị ở đầu trang, chân trang, trang Giới thiệu, Liên hệ và Hỗ trợ kỹ thuật. Bản đồ ở chân trang không tự đổi theo địa chỉ.</p>
      {state.error ? <p className="admin-error" role="alert">{state.error}</p> : null}
      {state.success ? <p className="admin-success" role="status">{state.success}</p> : null}
      <div className="admin-actions"><button className="admin-button admin-button-primary" type="submit" disabled={pending}>{pending ? "Đang lưu…" : "Lưu thông tin"}</button></div>
    </form>
  );
}
