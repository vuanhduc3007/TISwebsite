import "server-only";

import { cache } from "react";
import { draftMode } from "next/headers";
import { connection } from "next/server";
import type { RowDataPacket } from "mysql2";
import { getDatabasePool } from "@/lib/db";
import { getAdminSession } from "@/lib/admin/session";
import { isMissingTableError } from "@/lib/content-tables";
import { defaultLayoutDocument } from "@/lib/page-builder/defaults";
import {
  LAYOUT_KEYS,
  parseStoredLayout,
  type GlobalDocument,
  type GlobalKey,
  type LayoutDocument,
  type LayoutKey,
  type PageDocument,
  type PageKey
} from "@/lib/page-builder/schema";

type LayoutRow = RowDataPacket & {
  page_key: string;
  draft_json: unknown;
  draft_version: number;
  draft_updated_at: Date | null;
  draft_updated_by: string | null;
  published_json: unknown;
  published_at: Date | null;
  published_by: string | null;
};

function errorCode(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error ? String((error as { code?: unknown }).code) : (error as Error)?.name ?? "UNKNOWN";
}

function readStored(key: LayoutKey, stored: unknown): LayoutDocument | null {
  if (stored === null || stored === undefined) return null;
  try {
    return parseStoredLayout(key, stored);
  } catch (error) {
    // A stored layout that no longer validates must never break the site.
    console.error("[page layouts] ignoring invalid stored layout", { key, error: (error as Error).message });
    return null;
  }
}

// Draft content is shown only to a signed-in owner who opened the preview
// from the editor (Next.js draft mode). Everyone else sees published content.
export const isLayoutPreviewActive = cache(async () => {
  const mode = await draftMode();
  if (!mode.isEnabled) return false;
  const user = await getAdminSession().catch(() => null);
  return user?.role === "owner";
});

const loadPublicLayout = cache(async (key: LayoutKey): Promise<LayoutDocument> => {
  await connection();
  const preview = await isLayoutPreviewActive();
  try {
    const [rows] = await getDatabasePool().execute<LayoutRow[]>(
      `SELECT draft_json, published_json FROM page_layouts WHERE page_key = ? LIMIT 1`, [key]
    );
    const row = rows[0];
    if (row) {
      const chosen = (preview ? readStored(key, row.draft_json) : null) ?? readStored(key, row.published_json);
      if (chosen) return chosen;
    }
  } catch (error) {
    const code = errorCode(error);
    if (!isMissingTableError(error) && code !== "DatabaseConfigurationError") {
      console.error("[page layouts] using built-in layout", { key, code });
    }
  }
  return defaultLayoutDocument(key);
});

export async function getPageLayout(key: PageKey) {
  return await loadPublicLayout(key) as PageDocument;
}

export async function getGlobalLayout(key: GlobalKey) {
  return await loadPublicLayout(key) as GlobalDocument;
}

// ---------------------------------------------------------------------------
// Admin

export async function getLayoutTableReady() {
  try {
    await getDatabasePool().query(`SELECT 1 FROM page_layouts LIMIT 1`);
    return true;
  } catch (error) {
    if (isMissingTableError(error)) return false;
    throw error;
  }
}

export type LayoutEditorState = {
  document: LayoutDocument;
  draftVersion: number;
  hasDraft: boolean;
  isCustomized: boolean;
  publishedAt: string | null;
  publishedBy: string | null;
  draftUpdatedAt: string | null;
  draftUpdatedBy: string | null;
};

function toState(key: LayoutKey, row: LayoutRow | undefined): LayoutEditorState {
  const draft = row ? readStored(key, row.draft_json) : null;
  const published = row ? readStored(key, row.published_json) : null;
  return {
    document: draft ?? published ?? defaultLayoutDocument(key),
    draftVersion: Number(row?.draft_version ?? 0),
    hasDraft: Boolean(draft),
    isCustomized: Boolean(published),
    publishedAt: row?.published_at ? new Date(row.published_at).toISOString() : null,
    publishedBy: row?.published_by ?? null,
    draftUpdatedAt: row?.draft_updated_at ? new Date(row.draft_updated_at).toISOString() : null,
    draftUpdatedBy: row?.draft_updated_by ?? null
  };
}

export async function getLayoutEditorState(key: LayoutKey) {
  const [rows] = await getDatabasePool().execute<LayoutRow[]>(`SELECT * FROM page_layouts WHERE page_key = ? LIMIT 1`, [key]);
  return toState(key, rows[0]);
}

export async function getLayoutOverview() {
  const [rows] = await getDatabasePool().query<LayoutRow[]>(`SELECT * FROM page_layouts`);
  const byKey = new Map(rows.map((row) => [row.page_key, row]));
  return LAYOUT_KEYS.map((key) => ({ key, ...toState(key, byKey.get(key)) }));
}

export type LayoutRevisionSummary = { id: number; createdAt: string; publishedBy: string | null };

export async function getLayoutRevisions(key: LayoutKey, limit = 20): Promise<LayoutRevisionSummary[]> {
  const [rows] = await getDatabasePool().query<RowDataPacket[]>(
    `SELECT id, created_at, published_by FROM page_layout_revisions WHERE page_key = ? ORDER BY id DESC LIMIT ?`, [key, limit]
  );
  return rows.map((row) => ({ id: Number(row.id), createdAt: new Date(row.created_at).toISOString(), publishedBy: row.published_by ?? null }));
}

export async function getLayoutRevision(key: LayoutKey, id: number) {
  const [rows] = await getDatabasePool().execute<RowDataPacket[]>(
    `SELECT layout_json FROM page_layout_revisions WHERE page_key = ? AND id = ? LIMIT 1`, [key, id]
  );
  return rows[0] ? readStored(key, rows[0].layout_json) : null;
}
