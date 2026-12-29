import "server-only";

import type { RowDataPacket } from "mysql2";
import { getDatabasePool } from "@/lib/db";
import { isMissingTableError } from "@/lib/content-tables";

export type AdminCategory = RowDataPacket & {
  id: number;
  name: string;
  slug: string;
  sort_order: number;
  is_active: number;
  product_count: number;
};

export type AdminProduct = RowDataPacket & {
  id: number;
  slug: string;
  name: string;
  category_id: number;
  category_name: string;
  price_amount: number | null;
  price_label: string | null;
  price: string;
  image_url: string | null;
  image_alt: string | null;
  image_storage_key: string | null;
  brand: string;
  status: "draft" | "published";
  sort_order: number;
  description: string | null;
  specifications: unknown;
  // Added by migration 004_verified_specs; absent before it has run.
  specs_source_url?: string | null;
  specs_verified_at?: Date | null;
  deleted_at: Date | null;
  updated_at: Date;
};

export type AdminProjectImage = RowDataPacket & {
  id: number;
  project_id: number;
  image_url: string;
  caption: string | null;
  alt_text: string | null;
  storage_key: string | null;
  sort_order: number;
};

export type AdminProject = RowDataPacket & {
  id: number;
  name: string;
  client: string;
  pillar: "it" | "me" | "renewable";
  location: string | null;
  contract_value_vnd: number;
  contract_date: string | null;
  date_display: string | null;
  is_highlight: number;
  sort_order: number;
  status: "draft" | "published";
  deleted_at: Date | null;
  updated_at: Date;
  image_count: number;
  images?: AdminProjectImage[];
};

export async function getAdminDashboardCounts() {
  const [rows] = await getDatabasePool().query<RowDataPacket[]>(`
    SELECT
      (SELECT COUNT(*) FROM products WHERE deleted_at IS NULL) AS products,
      (SELECT COUNT(*) FROM products WHERE deleted_at IS NULL AND status = 'draft') AS draft_products,
      (SELECT COUNT(*) FROM projects WHERE deleted_at IS NULL) AS projects,
      (SELECT COUNT(*) FROM projects WHERE deleted_at IS NULL AND status = 'draft') AS draft_projects,
      (SELECT COUNT(*) FROM categories) AS categories,
      (SELECT COUNT(*) FROM admin_users WHERE is_active = 1) AS users
  `);
  return rows[0] as { products: number; draft_products: number; projects: number; draft_projects: number; categories: number; users: number };
}

export async function getAdminCategories() {
  const [rows] = await getDatabasePool().query<AdminCategory[]>(`
    SELECT c.id, c.name, c.slug, c.sort_order, c.is_active, COUNT(p.id) AS product_count
    FROM categories AS c
    LEFT JOIN products AS p ON p.category_id = c.id
    GROUP BY c.id
    ORDER BY c.sort_order ASC, c.id ASC
  `);
  return rows;
}

export async function getAdminCategory(id: number) {
  const [rows] = await getDatabasePool().execute<AdminCategory[]>(`
    SELECT c.id, c.name, c.slug, c.sort_order, c.is_active,
      (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS product_count
    FROM categories c WHERE c.id = ? LIMIT 1`, [id]);
  return rows[0] ?? null;
}

export async function getAdminProducts() {
  const [rows] = await getDatabasePool().query<AdminProduct[]>(`
    SELECT p.*, c.name AS category_name
    FROM products p
    INNER JOIN categories c ON c.id = p.category_id
    WHERE p.deleted_at IS NULL
    ORDER BY p.sort_order ASC, p.id DESC
  `);
  return rows;
}

export async function getAdminProduct(id: number) {
  const [rows] = await getDatabasePool().execute<AdminProduct[]>(`
    SELECT p.*, c.name AS category_name
    FROM products p
    INNER JOIN categories c ON c.id = p.category_id
    WHERE p.id = ? AND p.deleted_at IS NULL LIMIT 1`, [id]);
  return rows[0] ?? null;
}

export async function getAdminProjects() {
  const [rows] = await getDatabasePool().query<AdminProject[]>(`
    SELECT p.*, COUNT(pi.id) AS image_count
    FROM projects p
    LEFT JOIN project_images pi ON pi.project_id = p.id
    WHERE p.deleted_at IS NULL
    GROUP BY p.id
    ORDER BY p.sort_order ASC, p.id DESC
  `);
  return rows;
}

export async function getAdminProject(id: number) {
  const database = getDatabasePool();
  const [rows] = await database.execute<AdminProject[]>(`
    SELECT p.*, (SELECT COUNT(*) FROM project_images pi WHERE pi.project_id = p.id) AS image_count
    FROM projects p WHERE p.id = ? AND p.deleted_at IS NULL LIMIT 1`, [id]);
  const project = rows[0];
  if (!project) return null;
  const [images] = await database.execute<AdminProjectImage[]>(`
    SELECT id, project_id, image_url, caption, alt_text, storage_key, sort_order
    FROM project_images WHERE project_id = ? ORDER BY sort_order ASC, id ASC`, [id]);
  project.images = images;
  return project;
}

export async function getAdminUsers() {
  const [rows] = await getDatabasePool().query<RowDataPacket[]>(`
    SELECT id, email, role, is_active, must_change_password, last_login_at, created_at, updated_at
    FROM admin_users ORDER BY id ASC
  `);
  return rows as Array<{ id: number; email: string; role: "owner" | "editor"; is_active: number; must_change_password: number; last_login_at: Date | null; created_at: Date; updated_at: Date }>;
}

export type TrashedItem = { id: number; name: string; detail: string; deleted_at: Date };

export async function getTrashedProducts() {
  const [rows] = await getDatabasePool().query<RowDataPacket[]>(`
    SELECT p.id, p.name, CONCAT(c.name, ' · ', p.brand) AS detail, p.deleted_at
    FROM products p
    INNER JOIN categories c ON c.id = p.category_id
    WHERE p.deleted_at IS NOT NULL
    ORDER BY p.deleted_at DESC, p.id DESC
  `);
  return rows as TrashedItem[];
}

export async function getTrashedProjects() {
  const [rows] = await getDatabasePool().query<RowDataPacket[]>(`
    SELECT id, name, client AS detail, deleted_at
    FROM projects
    WHERE deleted_at IS NOT NULL
    ORDER BY deleted_at DESC, id DESC
  `);
  return rows as TrashedItem[];
}

export type AuditLogFilters = {
  action?: string;
  resourceType?: string;
  actor?: string;
  from?: string;
  to?: string;
  page?: number;
};

export const AUDIT_PAGE_SIZE = 50;

export async function getAuditLogs(filters: AuditLogFilters = {}) {
  const conditions: string[] = [];
  const values: Array<string | number> = [];
  if (filters.action) { conditions.push("action = ?"); values.push(filters.action); }
  if (filters.resourceType) { conditions.push("resource_type = ?"); values.push(filters.resourceType); }
  if (filters.actor) { conditions.push("actor_email LIKE ?"); values.push(`%${filters.actor.replace(/[\\%_]/g, "\\$&")}%`); }
  if (filters.from) { conditions.push("created_at >= ?"); values.push(`${filters.from} 00:00:00`); }
  if (filters.to) { conditions.push("created_at < DATE_ADD(?, INTERVAL 1 DAY)"); values.push(filters.to); }
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
  const page = Math.max(1, Math.min(Math.trunc(filters.page ?? 1), 10_000));
  const offset = (page - 1) * AUDIT_PAGE_SIZE;
  const database = getDatabasePool();
  const [countRows] = await database.execute<RowDataPacket[]>(`SELECT COUNT(*) AS total FROM admin_audit_logs ${where}`, values);
  const [rows] = await database.execute<RowDataPacket[]>(`
    SELECT id, actor_email, action, resource_type, resource_id, details, created_at
    FROM admin_audit_logs ${where}
    ORDER BY id DESC LIMIT ${AUDIT_PAGE_SIZE} OFFSET ${offset}
  `, values);
  return {
    total: Number(countRows[0]?.total ?? 0),
    page,
    logs: rows as Array<{ id: number; actor_email: string | null; action: string; resource_type: string; resource_id: string | null; details: unknown; created_at: Date }>
  };
}

export async function getAuditFilterOptions() {
  const database = getDatabasePool();
  const [actions] = await database.query<RowDataPacket[]>(`SELECT DISTINCT action FROM admin_audit_logs ORDER BY action`);
  const [resources] = await database.query<RowDataPacket[]>(`SELECT DISTINCT resource_type FROM admin_audit_logs ORDER BY resource_type`);
  return {
    actions: actions.map((row) => String(row.action)),
    resourceTypes: resources.map((row) => String(row.resource_type))
  };
}

export type ContactMessageStatus = "new" | "read" | "done";
export type AdminContactMessage = {
  id: number;
  name: string;
  phone: string;
  need: string;
  status: ContactMessageStatus;
  email_status: "pending" | "sent" | "failed";
  created_at: Date;
};

// Returns null when migration 002 has not created the inbox table yet.
export async function getContactMessages(status: ContactMessageStatus | "all" = "all") {
  try {
    const where = status === "all" ? "" : "WHERE status = ?";
    const [rows] = await getDatabasePool().execute<RowDataPacket[]>(`
      SELECT id, name, phone, need, status, email_status, created_at
      FROM contact_messages ${where}
      ORDER BY id DESC LIMIT 500
    `, status === "all" ? [] : [status]);
    const [counts] = await getDatabasePool().query<RowDataPacket[]>(`SELECT status, COUNT(*) AS count FROM contact_messages GROUP BY status`);
    const totals = { new: 0, read: 0, done: 0 } as Record<ContactMessageStatus, number>;
    for (const row of counts) totals[row.status as ContactMessageStatus] = Number(row.count);
    return { messages: rows as AdminContactMessage[], totals };
  } catch (error) {
    if (isMissingTableError(error)) return null;
    throw error;
  }
}

export async function getNewContactMessageCount() {
  try {
    const [rows] = await getDatabasePool().query<RowDataPacket[]>(`SELECT COUNT(*) AS count FROM contact_messages WHERE status = 'new'`);
    return Number(rows[0]?.count ?? 0);
  } catch (error) {
    if (isMissingTableError(error)) return null;
    throw error;
  }
}

export type AdminSupportTopic = {
  id: number;
  slug: string;
  category: "solar" | "wifi";
  title: string;
  summary: string;
  checks: string[];
  icon: "sun" | "bolt" | "battery" | "wifi" | "router" | "shield";
  status: "draft" | "published";
  sort_order: number;
  updated_at: Date;
};

function toSupportTopic(row: RowDataPacket): AdminSupportTopic {
  const raw = typeof row.checks === "string" ? JSON.parse(row.checks) : row.checks;
  return { ...(row as AdminSupportTopic), checks: Array.isArray(raw) ? raw.map(String) : [] };
}

// null = migration 002 has not created the table yet.
export async function getAdminSupportTopics() {
  try {
    const [rows] = await getDatabasePool().query<RowDataPacket[]>(`
      SELECT id, slug, category, title, summary, checks, icon, status, sort_order, updated_at
      FROM support_topics ORDER BY category ASC, sort_order ASC, id ASC
    `);
    return rows.map(toSupportTopic);
  } catch (error) {
    if (isMissingTableError(error)) return null;
    throw error;
  }
}

export async function getAdminSupportTopic(id: number) {
  const [rows] = await getDatabasePool().execute<RowDataPacket[]>(`
    SELECT id, slug, category, title, summary, checks, icon, status, sort_order, updated_at
    FROM support_topics WHERE id = ? LIMIT 1`, [id]);
  return rows[0] ? toSupportTopic(rows[0]) : null;
}

export async function getSiteSettingsTableReady() {
  try {
    await getDatabasePool().query(`SELECT 1 FROM site_settings LIMIT 1`);
    return true;
  } catch (error) {
    if (isMissingTableError(error)) return false;
    throw error;
  }
}
