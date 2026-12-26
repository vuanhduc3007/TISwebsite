import { draftMode } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/session";
import { isPageKey, isLayoutKey, PAGE_CONFIG } from "@/lib/page-builder/schema";

// Turns on Next.js draft mode for the signed-in owner and opens the public
// page. Public loaders still verify the owner session before showing drafts.
export async function GET(_request: Request, { params }: { params: Promise<{ key: string }> }) {
  const { key } = await params;
  if (!isLayoutKey(key)) notFound();
  await requireAdmin(["owner"]);
  (await draftMode()).enable();
  redirect(isPageKey(key) ? PAGE_CONFIG[key].path : "/");
}
