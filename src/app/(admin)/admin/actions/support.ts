"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ResultSetHeader } from "mysql2";
import { getDatabasePool } from "@/lib/db";
import { writeAuditLog } from "@/lib/admin/audit";
import { requireAdminForMutation } from "@/lib/admin/session";
import { AdminValidationError, enumValue, friendlyDatabaseError, integerValue, requiredText, slugValue } from "@/lib/admin/validation";

export type SupportTopicActionState = { error?: string };

const CATEGORIES = ["solar", "wifi"] as const;
const ICONS = ["sun", "bolt", "battery", "wifi", "router", "shield"] as const;
const STATUSES = ["draft", "published"] as const;

function checksValue(value: FormDataEntryValue | null) {
  const lines = (typeof value === "string" ? value : "").split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines.length === 0) throw new AdminValidationError("Cần ít nhất 1 bước kiểm tra.");
  if (lines.length > 12) throw new AdminValidationError("Tối đa 12 bước kiểm tra.");
  if (lines.some((line) => line.length > 300)) throw new AdminValidationError("Mỗi bước kiểm tra tối đa 300 ký tự.");
  return lines;
}

function topicInput(formData: FormData) {
  return {
    title: requiredText(formData.get("title"), "Tiêu đề"),
    slug: slugValue(formData.get("slug")),
    category: enumValue(formData.get("category"), "Nhóm", CATEGORIES),
    icon: enumValue(formData.get("icon"), "Biểu tượng", ICONS),
    summary: requiredText(formData.get("summary"), "Tóm tắt", 1_000),
    checks: checksValue(formData.get("checks")),
    status: enumValue(formData.get("status"), "Trạng thái", STATUSES),
    sortOrder: integerValue(formData.get("sort_order"), "Thứ tự", { min: -1_000_000, max: 1_000_000 })
  };
}

export async function createSupportTopicAction(_state: SupportTopicActionState, formData: FormData): Promise<SupportTopicActionState> {
  const actor = await requireAdminForMutation();
  let connection;
  let createdId = 0;
  try {
    const input = topicInput(formData);
    connection = await getDatabasePool().getConnection();
    await connection.beginTransaction();
    const [result] = await connection.execute<ResultSetHeader>(
      `INSERT INTO support_topics (slug, category, title, summary, checks, icon, status, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [input.slug, input.category, input.title, input.summary, JSON.stringify(input.checks), input.icon, input.status, input.sortOrder]
    );
    createdId = result.insertId;
    await writeAuditLog({ actorUserId: actor.id, actorEmail: actor.email, action: "create", resourceType: "support_topic", resourceId: createdId, details: { title: input.title, status: input.status } }, connection);
    await connection.commit();
  } catch (error) {
    if (connection) await connection.rollback().catch(() => undefined);
    if (error instanceof AdminValidationError) return { error: error.message };
    return { error: friendlyDatabaseError(error) };
  } finally {
    connection?.release();
  }
  revalidatePath("/news");
  revalidatePath("/admin/support");
  redirect(`/admin/support/${createdId}/edit?saved=1`);
}

export async function updateSupportTopicAction(id: number, _state: SupportTopicActionState, formData: FormData): Promise<SupportTopicActionState> {
  const actor = await requireAdminForMutation();
  let connection;
  try {
    const input = topicInput(formData);
    connection = await getDatabasePool().getConnection();
    await connection.beginTransaction();
    const [result] = await connection.execute<ResultSetHeader>(
      `UPDATE support_topics SET slug=?, category=?, title=?, summary=?, checks=?, icon=?, status=?, sort_order=? WHERE id=?`,
      [input.slug, input.category, input.title, input.summary, JSON.stringify(input.checks), input.icon, input.status, input.sortOrder, id]
    );
    if (result.affectedRows !== 1) throw new AdminValidationError("Không tìm thấy bài hỗ trợ.");
    await writeAuditLog({ actorUserId: actor.id, actorEmail: actor.email, action: "update", resourceType: "support_topic", resourceId: id, details: { title: input.title, status: input.status } }, connection);
    await connection.commit();
  } catch (error) {
    if (connection) await connection.rollback().catch(() => undefined);
    if (error instanceof AdminValidationError) return { error: error.message };
    return { error: friendlyDatabaseError(error) };
  } finally {
    connection?.release();
  }
  revalidatePath("/news");
  revalidatePath("/admin/support");
  redirect(`/admin/support/${id}/edit?saved=1`);
}

export async function deleteSupportTopicAction(id: number) {
  const actor = await requireAdminForMutation(["owner"]);
  const connection = await getDatabasePool().getConnection();
  try {
    await connection.beginTransaction();
    const [result] = await connection.execute<ResultSetHeader>(`DELETE FROM support_topics WHERE id=?`, [id]);
    if (result.affectedRows !== 1) throw new Error("NOT_FOUND");
    await writeAuditLog({ actorUserId: actor.id, actorEmail: actor.email, action: "delete", resourceType: "support_topic", resourceId: id }, connection);
    await connection.commit();
  } catch (error) {
    await connection.rollback().catch(() => undefined);
    throw error;
  } finally {
    connection.release();
  }
  revalidatePath("/news");
  revalidatePath("/admin/support");
  redirect("/admin/support?deleted=1");
}
