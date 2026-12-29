import "server-only";

import { cache } from "react";
import { connection } from "next/server";
import type { RowDataPacket } from "mysql2";
import { supportTopics as defaultSupportTopics, type SupportCategory, type SupportIcon, type SupportTopic } from "@/content/support";
import { getDatabasePool } from "@/lib/db";
import { COMPANY_SETTING_FIELDS, defaultCompanySettingValues, toCompanyInfo, type CompanySettingValues } from "@/lib/company-settings-contract";

const CATEGORY_LABELS: Record<SupportCategory, string> = { solar: "Năng lượng mặt trời", wifi: "Mạng Wi-Fi" };

function errorCode(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error ? String((error as { code?: unknown }).code) : (error as Error)?.name ?? "UNKNOWN";
}

// Company contact details are shown on every public page, so any database
// problem falls back to the built-in defaults instead of breaking the site.
export const getCompanySettingValues = cache(async (): Promise<CompanySettingValues> => {
  await connection();
  const values = defaultCompanySettingValues();
  try {
    const [rows] = await getDatabasePool().query<RowDataPacket[]>(`SELECT setting_key, setting_value FROM site_settings`);
    const allowed = new Set<string>(COMPANY_SETTING_FIELDS.map((field) => field.key));
    for (const row of rows) {
      const key = String(row.setting_key);
      const value = String(row.setting_value ?? "").trim();
      if (allowed.has(key) && value) values[key as keyof CompanySettingValues] = value;
    }
  } catch (error) {
    if (errorCode(error) !== "ER_NO_SUCH_TABLE" && errorCode(error) !== "DatabaseConfigurationError") {
      console.error("[site settings] using defaults", { code: errorCode(error) });
    }
  }
  return values;
});

export const getCompanyInfo = cache(async () => toCompanyInfo(await getCompanySettingValues()));

type SupportRow = RowDataPacket & {
  slug: string;
  category: SupportCategory;
  title: string;
  summary: string;
  checks: unknown;
  icon: SupportIcon;
  updated_at: Date | string | null;
};

function parseChecks(value: unknown): string[] {
  const parsed = typeof value === "string" ? (() => { try { return JSON.parse(value); } catch { return []; } })() : value;
  return Array.isArray(parsed) ? parsed.map((item) => String(item)).filter(Boolean) : [];
}

// Published support topics from the CMS. Before migration 002 (or without a
// database) the built-in topics are shown so the page never renders empty.
export const getPublishedSupportTopics = cache(async (): Promise<SupportTopic[]> => {
  await connection();
  try {
    const [rows] = await getDatabasePool().query<SupportRow[]>(`
      SELECT slug, category, title, summary, checks, icon, updated_at
      FROM support_topics
      WHERE status = 'published'
      ORDER BY sort_order ASC, id ASC
    `);
    return rows.map((row) => ({
      id: row.slug,
      category: row.category,
      categoryLabel: CATEGORY_LABELS[row.category],
      title: row.title,
      summary: row.summary,
      checks: parseChecks(row.checks),
      icon: row.icon,
      updatedAt: row.updated_at ? new Date(row.updated_at).toISOString() : null
    }));
  } catch (error) {
    if (errorCode(error) !== "ER_NO_SUCH_TABLE" && errorCode(error) !== "DatabaseConfigurationError") {
      console.error("[support topics] using built-in topics", { code: errorCode(error) });
    }
    return [...defaultSupportTopics];
  }
});
