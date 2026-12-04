"use server";

import { revalidatePath } from "next/cache";
import { getDatabasePool } from "@/lib/db";
import { writeAuditLog } from "@/lib/admin/audit";
import { requireAdminForMutation } from "@/lib/admin/session";
import { AdminValidationError, requiredText } from "@/lib/admin/validation";
import { COMPANY_SETTING_FIELDS } from "@/lib/company-settings-contract";

export type SettingsActionState = { error?: string; success?: string };

export async function saveCompanySettingsAction(_state: SettingsActionState, formData: FormData): Promise<SettingsActionState> {
  const actor = await requireAdminForMutation(["owner"]);
  let connection;
  try {
    const values = COMPANY_SETTING_FIELDS.map((field) => [field.key, requiredText(formData.get(field.key), field.label, field.maxLength)] as const);
    const email = values.find(([key]) => key === "email")?.[1] ?? "";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new AdminValidationError("Email liên hệ không hợp lệ.");
    const hotline = values.find(([key]) => key === "hotline")?.[1] ?? "";
    if (!/^[0-9+().\s-]{7,40}$/.test(hotline)) throw new AdminValidationError("Hotline không hợp lệ.");
    const established = values.find(([key]) => key === "established")?.[1] ?? "";
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(established)) throw new AdminValidationError("Ngày thành lập phải có dạng dd/mm/yyyy.");

    connection = await getDatabasePool().getConnection();
    await connection.beginTransaction();
    for (const [key, value] of values) {
      await connection.execute(
        `INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?) ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [key, value]
      );
    }
    await writeAuditLog({ actorUserId: actor.id, actorEmail: actor.email, action: "update", resourceType: "site_settings", resourceId: "company", details: Object.fromEntries(values) }, connection);
    await connection.commit();
  } catch (error) {
    if (connection) await connection.rollback().catch(() => undefined);
    if (error instanceof AdminValidationError) return { error: error.message };
    return { error: "Không thể lưu thông tin công ty. Vui lòng thử lại." };
  } finally {
    connection?.release();
  }
  revalidatePath("/", "layout");
  return { success: "Đã lưu. Thông tin mới hiển thị ngay trên website." };
}
