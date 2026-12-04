// Tables added by migration 002_admin_content. Until that migration has run,
// queries against them fail with ER_NO_SUCH_TABLE; callers fall back instead
// of breaking public pages or the admin dashboard.
export function isMissingTableError(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && (error as { code?: unknown }).code === "ER_NO_SUCH_TABLE";
}
