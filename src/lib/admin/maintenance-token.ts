import { createHash, timingSafeEqual } from "node:crypto";

type Environment = Record<string, string | undefined>;

export const MAINTENANCE_ACTIONS = ["migrate-content", "recover-owner"] as const;
export type MaintenanceAction = (typeof MAINTENANCE_ACTIONS)[number];

// The temporary maintenance endpoint exists only while ADMIN_MAINTENANCE_TOKEN
// is set to 32-256 characters. Any missing, short or wrong token is reported
// as "not found" so the route is indistinguishable from an absent page.
export function isMaintenanceRequestAuthorized(authorization: string | null, env: Environment) {
  const expected = env.ADMIN_MAINTENANCE_TOKEN?.trim() ?? "";
  if (expected.length < 32 || expected.length > 256) return false;
  const supplied = authorization?.replace(/^Bearer\s+/i, "").trim() ?? "";
  if (!supplied || supplied.length > 256) return false;
  return timingSafeEqual(
    createHash("sha256").update(supplied).digest(),
    createHash("sha256").update(expected).digest()
  );
}

export function maintenanceActionValue(value: unknown): MaintenanceAction | null {
  return typeof value === "string" && (MAINTENANCE_ACTIONS as readonly string[]).includes(value)
    ? value as MaintenanceAction
    : null;
}
