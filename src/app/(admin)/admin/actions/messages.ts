"use server";

import { revalidatePath } from "next/cache";
import type { ResultSetHeader } from "mysql2";
import { getDatabasePool } from "@/lib/db";
import { writeAuditLog } from "@/lib/admin/audit";
import { requireAdminForMutation } from "@/lib/admin/session";

const STATUSES = ["new", "read", "done"] as const;
type MessageStatus = (typeof STATUSES)[number];

export async function setContactMessageStatusAction(id: number, status: MessageStatus) {
  const actor = await requireAdminForMutation();
  if (!Number.isSafeInteger(id) || id < 1 || !STATUSES.includes(status)) throw new Error("INVALID_INPUT");
  const connection = await getDatabasePool().getConnection();
  try {
    await connection.beginTransaction();
    const [result] = await connection.execute<ResultSetHeader>(`UPDATE contact_messages SET status=? WHERE id=?`, [status, id]);
    if (result.affectedRows !== 1) throw new Error("NOT_FOUND");
    await writeAuditLog({ actorUserId: actor.id, actorEmail: actor.email, action: "update_status", resourceType: "contact_message", resourceId: id, details: { status } }, connection);
    await connection.commit();
  } catch (error) {
    await connection.rollback().catch(() => undefined);
    throw error;
  } finally {
    connection.release();
  }
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}

export async function deleteContactMessageAction(id: number) {
  const actor = await requireAdminForMutation(["owner"]);
  if (!Number.isSafeInteger(id) || id < 1) throw new Error("INVALID_INPUT");
  const connection = await getDatabasePool().getConnection();
  try {
    await connection.beginTransaction();
    const [result] = await connection.execute<ResultSetHeader>(`DELETE FROM contact_messages WHERE id=?`, [id]);
    if (result.affectedRows !== 1) throw new Error("NOT_FOUND");
    // Do not copy the visitor's name/phone into the permanent audit trail.
    await writeAuditLog({ actorUserId: actor.id, actorEmail: actor.email, action: "delete", resourceType: "contact_message", resourceId: id }, connection);
    await connection.commit();
  } catch (error) {
    await connection.rollback().catch(() => undefined);
    throw error;
  } finally {
    connection.release();
  }
  revalidatePath("/admin/messages");
  revalidatePath("/admin");
}
