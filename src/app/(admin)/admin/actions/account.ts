"use server";

import { redirect } from "next/navigation";
import type { RowDataPacket } from "mysql2";
import { getDatabasePool } from "@/lib/db";
import { writeAuditLog } from "@/lib/admin/audit";
import { DUMMY_PASSWORD_HASH, hashPassword, verifyPassword } from "@/lib/admin/password";
import { consumeRateLimit } from "@/lib/admin/rate-limit";
import { revokeCurrentSession, requireAdminForMutation } from "@/lib/admin/session";
import { AdminValidationError } from "@/lib/admin/validation";

export type AccountActionState = { error?: string };

export async function changeOwnPasswordAction(_state: AccountActionState, formData: FormData): Promise<AccountActionState> {
  const actor = await requireAdminForMutation();
  let connection;
  try {
    const current = typeof formData.get("current_password") === "string" ? String(formData.get("current_password")) : "";
    const next = typeof formData.get("new_password") === "string" ? String(formData.get("new_password")) : "";
    const confirm = typeof formData.get("confirm_password") === "string" ? String(formData.get("confirm_password")) : "";
    if (!current) throw new AdminValidationError("Vui lòng nhập mật khẩu hiện tại.");
    if (next.length < 12 || next.length > 256) throw new AdminValidationError("Mật khẩu mới phải có từ 12 đến 256 ký tự.");
    if (next !== confirm) throw new AdminValidationError("Hai lần nhập mật khẩu mới không khớp.");
    if (next === current) throw new AdminValidationError("Mật khẩu mới phải khác mật khẩu hiện tại.");

    const limit = await consumeRateLimit("password-change", `user:${actor.id}`, 5, 15 * 60);
    if (!limit.allowed) throw new AdminValidationError("Bạn đã thử quá nhiều lần. Vui lòng thử lại sau.");

    connection = await getDatabasePool().getConnection();
    await connection.beginTransaction();
    const [rows] = await connection.execute<(RowDataPacket & { password_hash: string })[]>(
      `SELECT password_hash FROM admin_users WHERE id=? AND is_active=1 FOR UPDATE`, [actor.id]
    );
    const valid = await verifyPassword(current, rows[0]?.password_hash ?? DUMMY_PASSWORD_HASH);
    if (!rows[0] || !valid) throw new AdminValidationError("Mật khẩu hiện tại không đúng.");
    const passwordHash = await hashPassword(next);
    await connection.execute(`UPDATE admin_users SET password_hash=?, must_change_password=0 WHERE id=?`, [passwordHash, actor.id]);
    // Sign out every session of this account, including the current one.
    await connection.execute(`UPDATE admin_sessions SET revoked_at=CURRENT_TIMESTAMP WHERE user_id=? AND revoked_at IS NULL`, [actor.id]);
    await writeAuditLog({ actorUserId: actor.id, actorEmail: actor.email, action: "change_own_password", resourceType: "admin_user", resourceId: actor.id }, connection);
    await connection.commit();
  } catch (error) {
    if (connection) await connection.rollback().catch(() => undefined);
    if (error instanceof AdminValidationError) return { error: error.message };
    return { error: "Không thể đổi mật khẩu. Vui lòng thử lại." };
  } finally {
    connection?.release();
  }
  await revokeCurrentSession();
  redirect("/admin/login?password_changed=1");
}
