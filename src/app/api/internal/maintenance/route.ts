import mysql from "mysql2/promise";
import { NextResponse } from "next/server";
import { supportTopics } from "@/content/support";
import { writeAuditLog } from "@/lib/admin/audit";
import { applyContentMigration, ContentMigrationRefusal, type MigrationConnection } from "@/lib/admin/content-migration";
import { applyLayoutMigration, LAYOUT_MIGRATION_VERSION, LayoutMigrationRefusal } from "@/lib/admin/layout-migration";
import { applySpecsMigration, SPECS_MIGRATION_VERSION, SpecsMigrationRefusal, type SpecsMigrationConnection } from "@/lib/admin/specs-migration";
import { isMaintenanceRequestAuthorized, maintenanceActionValue } from "@/lib/admin/maintenance-token";
import { hashPassword } from "@/lib/admin/password";
import { getDatabaseConnectionOptions, getDatabasePool } from "@/lib/db";
import productSpecs from "../../../../../data/product-specs.json";
import { RecoveryRefusal, recoverOwnerPassword } from "../../../../../scripts/admin-password-recovery.mjs";

// TEMPORARY maintenance endpoint. It is inert (404) unless the operator sets
// ADMIN_MAINTENANCE_TOKEN in the protected host environment. Remove the token
// and this route after the one-time content migration / owner recovery.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

function respond(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

async function readAction(request: Request) {
  const text = await request.text();
  if (text.length > 1_000) return null;
  try {
    const parsed: unknown = JSON.parse(text);
    if (!parsed || typeof parsed !== "object") return null;
    return maintenanceActionValue((parsed as Record<string, unknown>).action);
  } catch {
    return null;
  }
}

// Applies every pending additive migration in order (002, 003, 004); each one
// is a guarded no-op when it was already applied.
async function migrateContent() {
  const connection = await getDatabasePool().getConnection();
  try {
    const result = await applyContentMigration(connection as unknown as MigrationConnection, supportTopics);
    if (result.status === "applied") {
      await writeAuditLog({ action: "content_migration", resourceType: "schema", resourceId: "002_admin_content", details: { seededSupportTopics: result.seededSupportTopics } }, connection);
    }
    const layouts = await applyLayoutMigration(connection as unknown as MigrationConnection);
    if (layouts.status === "applied") {
      await writeAuditLog({ action: "content_migration", resourceType: "schema", resourceId: LAYOUT_MIGRATION_VERSION }, connection);
    }
    const specs = await applySpecsMigration(connection as unknown as SpecsMigrationConnection, productSpecs);
    if (specs.status === "applied") {
      await writeAuditLog({ action: "content_migration", resourceType: "schema", resourceId: SPECS_MIGRATION_VERSION, details: { updated: specs.updated, nameChanged: specs.nameChanged, editedInAdmin: specs.editedInAdmin } }, connection);
    }
    return respond({ ok: true, ...result, pageLayouts: layouts.status, productSpecs: specs }, 200);
  } catch (error) {
    if (error instanceof ContentMigrationRefusal || error instanceof LayoutMigrationRefusal || error instanceof SpecsMigrationRefusal) return respond({ ok: false, reason: error.code }, 409);
    console.error("[maintenance] content migration failed", { code: typeof error === "object" && error && "code" in error ? String(error.code) : "UNKNOWN" });
    return respond({ ok: false, reason: "MIGRATION_FAILED" }, 503);
  } finally {
    connection.release();
  }
}

async function recoverOwner() {
  try {
    await recoverOwnerPassword({
      env: process.env,
      openConnection: () => mysql.createConnection(getDatabaseConnectionOptions(process.env)),
      hashPassword
    });
    return respond({ ok: true, status: "owner_password_recovered" }, 200);
  } catch (error) {
    // Refusal codes contain no secret; never echo DB errors or the password.
    if (error instanceof RecoveryRefusal) return respond({ ok: false, reason: error.code }, 409);
    console.error("[maintenance] owner recovery failed");
    return respond({ ok: false, reason: "INTERNAL_ERROR" }, 503);
  }
}

export async function POST(request: Request) {
  if (!isMaintenanceRequestAuthorized(request.headers.get("authorization"), process.env)) {
    return respond({ ok: false }, 404);
  }
  const action = await readAction(request);
  if (action === "migrate-content") return migrateContent();
  if (action === "recover-owner") return recoverOwner();
  return respond({ ok: false, reason: "UNKNOWN_ACTION" }, 400);
}

export function GET() {
  return respond({ ok: false }, 404);
}
