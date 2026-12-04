"use client";

import { useActionState } from "react";
import type { SupportTopicActionState } from "@/app/(admin)/admin/actions/support";

type Action = (state: SupportTopicActionState, formData: FormData) => Promise<SupportTopicActionState>;
type Initial = {
  title?: string; slug?: string; category?: "solar" | "wifi"; icon?: string; summary?: string;
  checks?: string[]; status?: "draft" | "published"; sortOrder?: number;
};

const ICON_OPTIONS = [
  ["sun", "Mặt trời"], ["bolt", "Tia điện"], ["battery", "Pin lưu trữ"],
  ["wifi", "Wi-Fi"], ["router", "Router"], ["shield", "Bảo mật"]
] as const;

export function SupportTopicForm({ action, initial = {} }: { action: Action; initial?: Initial }) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form action={formAction} className="admin-form admin-form-wide">
      <div className="admin-form-grid">
        <label><span>Tiêu đề *</span><input name="title" defaultValue={initial.title} maxLength={255} required /></label>
        <label><span>Slug *</span><input name="slug" defaultValue={initial.slug} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={191} required /></label>
        <label><span>Nhóm *</span><select name="category" defaultValue={initial.category ?? "solar"}><option value="solar">Năng lượng mặt trời</option><option value="wifi">Mạng Wi-Fi</option></select></label>
        <label><span>Biểu tượng *</span><select name="icon" defaultValue={initial.icon ?? "sun"}>{ICON_OPTIONS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label><span>Trạng thái *</span><select name="status" defaultValue={initial.status ?? "draft"}><option value="draft">Bản nháp</option><option value="published">Đã xuất bản</option></select></label>
        <label><span>Thứ tự *</span><input name="sort_order" type="number" defaultValue={initial.sortOrder ?? 0} required /></label>
      </div>
      <label><span>Tóm tắt *</span><textarea name="summary" rows={3} defaultValue={initial.summary} maxLength={1000} required /></label>
      <label><span>Các bước kiểm tra * (mỗi dòng một bước, tối đa 12)</span><textarea name="checks" rows={6} defaultValue={(initial.checks ?? []).join("\n")} required /></label>
      {state.error ? <p className="admin-error" role="alert">{state.error}</p> : null}
      <div className="admin-actions"><button className="admin-button admin-button-primary" type="submit" disabled={pending}>{pending ? "Đang lưu…" : "Lưu bài hỗ trợ"}</button></div>
    </form>
  );
}
