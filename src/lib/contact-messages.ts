import "server-only";

import type { ResultSetHeader } from "mysql2";
import { getDatabasePool } from "@/lib/db";
import { isMissingTableError } from "@/lib/content-tables";

export type ContactMessageInput = { name: string; phone: string; need: string; ipHash: string | null };

// Returns the new row id, or null when the inbox table does not exist yet.
export async function saveContactMessage(input: ContactMessageInput) {
  try {
    const [result] = await getDatabasePool().execute<ResultSetHeader>(
      `INSERT INTO contact_messages (name, phone, need, ip_hash) VALUES (?, ?, ?, ?)`,
      [input.name, input.phone, input.need, input.ipHash]
    );
    return result.insertId;
  } catch (error) {
    if (isMissingTableError(error)) return null;
    throw error;
  }
}

export async function setContactEmailStatus(id: number, status: "sent" | "failed") {
  await getDatabasePool().execute(`UPDATE contact_messages SET email_status=? WHERE id=?`, [status, id]);
}
