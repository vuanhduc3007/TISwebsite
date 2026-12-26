"use server";

import { revalidatePath } from "next/cache";
import type { PoolConnection, RowDataPacket } from "mysql2/promise";
import { getDatabasePool } from "@/lib/db";
import { writeAuditLog } from "@/lib/admin/audit";
import { storeImage } from "@/lib/admin/media";
import { requireAdminForMutation } from "@/lib/admin/session";
import { defaultLayoutDocument } from "@/lib/page-builder/defaults";
import { getLayoutRevision } from "@/lib/page-builder/repository";
import {
  isLayoutKey,
  LayoutValidationError,
  sanitizeLayoutDocument,
  serializeLayoutDocument,
  type LayoutDocument,
  type LayoutKey
} from "@/lib/page-builder/schema";

// Page layouts change how the public site looks, so only the owner may edit
// them (requested by the customer). Every write is audited and each publish
// keeps a revision that can be restored into the draft.

export type LayoutActionResult =
  | { ok: true; message: string; draftVersion: number; hasDraft: boolean; document?: LayoutDocument; publishedAt?: string }
  | { ok: false; error: string; conflict?: boolean };

const MAX_LAYOUT_JSON_BYTES = 400_000;
const KEPT_REVISIONS = 20;

class LayoutConflictError extends Error {}

function parseInput(key: unknown, json: unknown): { key: LayoutKey; document: LayoutDocument } {
  if (!isLayoutKey(key)) throw new LayoutValidationError("Trang không hợp lệ.");
  if (typeof json !== "string" || json.length > MAX_LAYOUT_JSON_BYTES) throw new LayoutValidationError("Bố cục quá lớn.");
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    throw new LayoutValidationError("Dữ liệu bố cục không đọc được.");
  }
  return { key, document: sanitizeLayoutDocument(key, parsed) };
}

function baseVersionValue(value: unknown) {
  const version = Number(value);
  if (!Number.isSafeInteger(version) || version < 0) throw new LayoutValidationError("Phiên bản không hợp lệ.");
  return version;
}

async function lockRow(connection: PoolConnection, key: LayoutKey, baseVersion: number) {
  const [rows] = await connection.execute<RowDataPacket[]>(
    `SELECT draft_version FROM page_layouts WHERE page_key = ? FOR UPDATE`, [key]
  );
  const current = rows[0] ? Number(rows[0].draft_version) : 0;
  if (current !== baseVersion) throw new LayoutConflictError();
  if (!rows[0]) {
    await connection.execute(`INSERT INTO page_layouts (page_key, draft_version) VALUES (?, 0)`, [key]);
  }
  return current + 1;
}

function failure(error: unknown, fallback: string): LayoutActionResult {
  if (error instanceof LayoutValidationError) return { ok: false, error: error.message };
  if (error instanceof LayoutConflictError) {
    return { ok: false, conflict: true, error: "Bố cục vừa được thay đổi ở nơi khác (tab hoặc thiết bị khác). Hãy tải lại trang để lấy bản mới nhất trước khi lưu." };
  }
  console.error("[page layouts] action failed", { code: typeof error === "object" && error && "code" in error ? String(error.code) : (error as Error)?.name });
  return { ok: false, error: fallback };
}

async function writeDraft(key: LayoutKey, document: LayoutDocument | null, baseVersion: number, action: string, details: Record<string, unknown> = {}) {
  const actor = await requireAdminForMutation(["owner"]);
  const connection = await getDatabasePool().getConnection();
  try {
    await connection.beginTransaction();
    const nextVersion = await lockRow(connection, key, baseVersion);
    await connection.execute(
      `UPDATE page_layouts SET draft_json = ?, draft_version = ?, draft_updated_at = CURRENT_TIMESTAMP, draft_updated_by = ? WHERE page_key = ?`,
      [document ? serializeLayoutDocument(document) : null, nextVersion, actor.email, key]
    );
    await writeAuditLog({ actorUserId: actor.id, actorEmail: actor.email, action, resourceType: "page_layout", resourceId: key, details }, connection);
    await connection.commit();
    return nextVersion;
  } catch (error) {
    await connection.rollback().catch(() => undefined);
    throw error;
  } finally {
    connection.release();
  }
}

export async function saveLayoutDraftAction(key: string, json: string, baseVersion: number): Promise<LayoutActionResult> {
  try {
    const input = parseInput(key, json);
    const version = await writeDraft(input.key, input.document, baseVersionValue(baseVersion), "update_draft");
    return { ok: true, message: "Đã lưu bản nháp. Khách truy cập chưa thấy thay đổi cho tới khi bạn xuất bản.", draftVersion: version, hasDraft: true };
  } catch (error) {
    return failure(error, "Không thể lưu bản nháp. Vui lòng thử lại.");
  }
}

export async function publishLayoutAction(key: string, json: string, baseVersion: number): Promise<LayoutActionResult> {
  let publishedAt: string;
  let version: number;
  try {
    const input = parseInput(key, json);
    const base = baseVersionValue(baseVersion);
    const actor = await requireAdminForMutation(["owner"]);
    const serialized = serializeLayoutDocument(input.document);
    const connection = await getDatabasePool().getConnection();
    try {
      await connection.beginTransaction();
      version = await lockRow(connection, input.key, base);
      await connection.execute(
        `UPDATE page_layouts
         SET published_json = ?, published_at = CURRENT_TIMESTAMP, published_by = ?,
             draft_json = NULL, draft_version = ?, draft_updated_at = CURRENT_TIMESTAMP, draft_updated_by = ?
         WHERE page_key = ?`,
        [serialized, actor.email, version, actor.email, input.key]
      );
      await connection.execute(
        `INSERT INTO page_layout_revisions (page_key, layout_json, published_by) VALUES (?, ?, ?)`,
        [input.key, serialized, actor.email]
      );
      // Keep the newest revisions only; older ones are pruned in the same transaction.
      const [old] = await connection.query<RowDataPacket[]>(
        `SELECT id FROM page_layout_revisions WHERE page_key = ? ORDER BY id DESC LIMIT 1000 OFFSET ?`, [input.key, KEPT_REVISIONS]
      );
      if (old.length) {
        await connection.query(`DELETE FROM page_layout_revisions WHERE id IN (?)`, [old.map((row) => Number(row.id))]);
      }
      await writeAuditLog({ actorUserId: actor.id, actorEmail: actor.email, action: "publish", resourceType: "page_layout", resourceId: input.key }, connection);
      await connection.commit();
      publishedAt = new Date().toISOString();
    } catch (error) {
      await connection.rollback().catch(() => undefined);
      throw error;
    } finally {
      connection.release();
    }
  } catch (error) {
    return failure(error, "Không thể xuất bản. Vui lòng thử lại.");
  }
  revalidatePath("/", "layout");
  return { ok: true, message: "Đã xuất bản. Thay đổi đã hiển thị trên website.", draftVersion: version, hasDraft: false, publishedAt };
}

export async function discardLayoutDraftAction(key: string, baseVersion: number): Promise<LayoutActionResult> {
  try {
    if (!isLayoutKey(key)) throw new LayoutValidationError("Trang không hợp lệ.");
    const version = await writeDraft(key, null, baseVersionValue(baseVersion), "discard_draft");
    return { ok: true, message: "Đã bỏ bản nháp và quay về bản đang hiển thị.", draftVersion: version, hasDraft: false };
  } catch (error) {
    return failure(error, "Không thể bỏ bản nháp. Vui lòng thử lại.");
  }
}

export async function restoreLayoutRevisionAction(key: string, revisionId: number, baseVersion: number): Promise<LayoutActionResult> {
  try {
    if (!isLayoutKey(key)) throw new LayoutValidationError("Trang không hợp lệ.");
    await requireAdminForMutation(["owner"]);
    const id = Number(revisionId);
    if (!Number.isSafeInteger(id) || id < 1) throw new LayoutValidationError("Phiên bản không hợp lệ.");
    const document = await getLayoutRevision(key, id);
    if (!document) throw new LayoutValidationError("Không tìm thấy phiên bản này hoặc nó không còn hợp lệ.");
    const version = await writeDraft(key, document, baseVersionValue(baseVersion), "restore_revision", { revisionId: id });
    return { ok: true, message: "Đã đưa phiên bản cũ vào bản nháp. Kiểm tra rồi bấm Xuất bản để áp dụng.", draftVersion: version, hasDraft: true, document };
  } catch (error) {
    return failure(error, "Không thể khôi phục phiên bản. Vui lòng thử lại.");
  }
}

export async function resetLayoutToDefaultAction(key: string, baseVersion: number): Promise<LayoutActionResult> {
  try {
    if (!isLayoutKey(key)) throw new LayoutValidationError("Trang không hợp lệ.");
    const document = defaultLayoutDocument(key);
    const version = await writeDraft(key, document, baseVersionValue(baseVersion), "reset_default");
    return { ok: true, message: "Đã đưa thiết kế mặc định vào bản nháp. Bấm Xuất bản để áp dụng.", draftVersion: version, hasDraft: true, document };
  } catch (error) {
    return failure(error, "Không thể khôi phục mặc định. Vui lòng thử lại.");
  }
}

export type UploadPageImageResult = { ok: true; url: string } | { ok: false; error: string };

export async function uploadPageImageAction(formData: FormData): Promise<UploadPageImageResult> {
  const actor = await requireAdminForMutation(["owner"]);
  const file = formData.get("image");
  if (!(file instanceof File) || !file.size) return { ok: false, error: "Hãy chọn một ảnh JPEG, PNG hoặc WebP." };
  try {
    const stored = await storeImage(file, "pages");
    if (!stored) return { ok: false, error: "Hãy chọn một ảnh." };
    await writeAuditLog({ actorUserId: actor.id, actorEmail: actor.email, action: "upload_image", resourceType: "page_layout", resourceId: stored.storageKey, details: { bytes: stored.fileSize } });
    return { ok: true, url: stored.url };
  } catch (error) {
    return { ok: false, error: error instanceof Error && /ảnh|Ảnh|Cloudinary|MEDIA/.test(error.message) ? error.message : "Không thể tải ảnh lên." };
  }
}
