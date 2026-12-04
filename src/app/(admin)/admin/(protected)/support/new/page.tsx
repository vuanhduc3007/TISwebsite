import Link from "next/link";
import { createSupportTopicAction } from "@/app/(admin)/admin/actions/support";
import { SupportTopicForm } from "@/components/admin/support-topic-form";

export default function NewSupportTopicPage() {
  return (
    <>
      <header className="admin-page-header"><div><Link href="/admin/support">← Bài hỗ trợ</Link><h1>Thêm bài hỗ trợ</h1></div></header>
      <SupportTopicForm action={createSupportTopicAction} />
    </>
  );
}
