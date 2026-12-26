import { readdir } from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  discardLayoutDraftAction,
  publishLayoutAction,
  resetLayoutToDefaultAction,
  restoreLayoutRevisionAction,
  saveLayoutDraftAction,
  uploadPageImageAction
} from "@/app/(admin)/admin/actions/pages";
import { MigrationPendingNotice } from "@/components/admin/migration-pending-notice";
import { PageEditor } from "@/components/admin/page-editor/page-editor";
import { LAYOUT_MIGRATION_VERSION } from "@/lib/admin/layout-migration";
import { requireAdmin } from "@/lib/admin/session";
import { getLayoutEditorState, getLayoutRevisions, getLayoutTableReady } from "@/lib/page-builder/repository";
import { isLayoutKey, layoutKeyLabel } from "@/lib/page-builder/schema";

export const metadata = { title: "Chỉnh giao diện trang" };

const IMAGE_FILE = /\.(jpe?g|png|webp|svg)$/i;
const GALLERY_ROOTS = ["images/projects", "images/admin-uploads/pages", "images/products", "brand"];

// Images already shipped with the website, offered as a picker next to upload.
async function listSiteImages() {
  const publicDir = path.join(process.cwd(), "public");
  const found: string[] = [];
  async function walk(relative: string, depth: number) {
    if (found.length >= 400 || depth > 3) return;
    let entries;
    try {
      entries = await readdir(path.join(publicDir, relative), { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const child = `${relative}/${entry.name}`;
      if (entry.isDirectory()) await walk(child, depth + 1);
      else if (IMAGE_FILE.test(entry.name) && /^[A-Za-z0-9._\-/]+$/.test(child)) found.push(`/${child}`);
    }
  }
  for (const root of GALLERY_ROOTS) await walk(root, 0);
  return found.slice(0, 400);
}

export default async function PageEditorRoute({ params }: { params: Promise<{ key: string }> }) {
  await requireAdmin(["owner"]);
  const { key } = await params;
  if (!isLayoutKey(key)) notFound();
  const ready = await getLayoutTableReady();
  if (!ready) {
    return (
      <>
        <header className="admin-page-header"><div><p className="admin-eyebrow">Giao diện trang</p><h1>{layoutKeyLabel(key)}</h1></div></header>
        <MigrationPendingNotice version={LAYOUT_MIGRATION_VERSION} />
      </>
    );
  }
  const [state, revisions, images] = await Promise.all([getLayoutEditorState(key), getLayoutRevisions(key), listSiteImages()]);
  return (
    <>
      <header className="admin-page-header">
        <div><p className="admin-eyebrow">Giao diện trang</p><h1>{layoutKeyLabel(key)}</h1></div>
        <Link href="/admin/pages">← Tất cả trang</Link>
      </header>
      <PageEditor
        layoutKey={key}
        initialState={state}
        revisions={revisions}
        images={images}
        actions={{
          save: saveLayoutDraftAction,
          publish: publishLayoutAction,
          discard: discardLayoutDraftAction,
          restore: restoreLayoutRevisionAction,
          reset: resetLayoutToDefaultAction,
          upload: uploadPageImageAction
        }}
      />
    </>
  );
}
