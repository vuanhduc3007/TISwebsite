import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteSupportTopicAction, updateSupportTopicAction } from "@/app/(admin)/admin/actions/support";
import { SupportTopicForm } from "@/components/admin/support-topic-form";
import { getAdminSupportTopic } from "@/lib/admin/repository";
import { requireAdmin } from "@/lib/admin/session";

export default async function EditSupportTopicPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const user = await requireAdmin();
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id < 1) notFound();
  const topic = await getAdminSupportTopic(id);
  if (!topic) notFound();
  const { saved } = await searchParams;
  return (
    <>
      <header className="admin-page-header"><div><Link href="/admin/support">← Bài hỗ trợ</Link><h1>Sửa bài hỗ trợ</h1></div><a className="admin-button" href="/news" target="_blank" rel="noreferrer">Xem public</a></header>
      {saved ? <p className="admin-success" role="status">Đã lưu.</p> : null}
      <SupportTopicForm action={updateSupportTopicAction.bind(null, id)} initial={{ title: topic.title, slug: topic.slug, category: topic.category, icon: topic.icon, summary: topic.summary, checks: topic.checks, status: topic.status, sortOrder: topic.sort_order }} />
      {user.role === "owner" ? <section className="admin-danger-zone"><h2>Vùng nguy hiểm</h2><form action={deleteSupportTopicAction.bind(null, id)}><button className="admin-button admin-button-danger" type="submit">Xóa vĩnh viễn</button></form></section> : null}
    </>
  );
}
