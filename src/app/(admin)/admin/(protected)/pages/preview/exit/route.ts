import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

// Leaving preview only removes the draft-mode cookie; it needs no session.
export async function GET() {
  (await draftMode()).disable();
  redirect("/admin/pages");
}
