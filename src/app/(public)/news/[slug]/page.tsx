import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { PageIntro } from "@/components/page-intro";
import { SupportHelp } from "@/components/support-help";
import { articleNode } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { absoluteUrl, supportPath } from "@/lib/seo/urls";
import { getPublishedSupportTopics } from "@/lib/site-content-repository";

type SupportTopicPageProps = { params: Promise<{ slug: string }> };

async function findTopic(slug: string) {
  const topics = await getPublishedSupportTopics();
  return { topics, topic: topics.find((item) => item.id === slug) };
}

export async function generateMetadata({ params }: SupportTopicPageProps): Promise<Metadata> {
  const { topic } = await findTopic((await params).slug);
  if (!topic) return { title: "Không tìm thấy hướng dẫn", robots: { index: false } };
  return pageMetadata({ title: topic.title, description: `${topic.summary} ${topic.checks[0] ?? ""}`, path: supportPath(topic.id), type: "article" });
}

export default async function SupportTopicPage({ params }: SupportTopicPageProps) {
  const { topics, topic } = await findTopic((await params).slug);
  if (!topic) notFound();
  const related = topics.filter((item) => item.id !== topic.id && item.category === topic.category);
  return (
    <main id="content">
      <JsonLd nodes={articleNode({ title: topic.title, description: topic.summary, path: supportPath(topic.id), modified: topic.updatedAt }, absoluteUrl)} />
      <PageIntro crumbs={[{ label: "Hỗ trợ kỹ thuật", path: "/news" }, { label: topic.title, path: supportPath(topic.id) }]} title={topic.title} description={topic.summary} />
      <div className="site-shell grid gap-12 pb-16 md:pb-24 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-16">
        <div>
          <h2 className="text-2xl">Các bước kiểm tra</h2>
          <ol className="mt-6 grid gap-6">
            {topic.checks.map((check, index) => (
              <li className="grid grid-cols-[2.5rem_1fr] items-start gap-3 text-lg" key={check}>
                <span className="grid h-10 w-10 place-items-center rounded-full bg-[var(--accent-fill)] font-bold text-[var(--on-accent)]" aria-hidden="true">{index + 1}</span>
                <span className="pt-1">{check}</span>
              </li>
            ))}
          </ol>
          {topic.category === "solar" ? (
            <p className="mt-8 rounded-[var(--radius-button)] bg-[var(--accent-soft)] p-5">
              <strong>An toàn:</strong> dây DC từ tấm pin vẫn có điện áp cao khi trời sáng, kể cả lúc đã ngắt điện lưới. Không tự tháo giắc, mở inverter hoặc leo mái khi ướt.
            </p>
          ) : null}
        </div>
        {related.length ? (
          <nav aria-label="Hướng dẫn liên quan">
            <h2 className="text-xl">Hướng dẫn liên quan</h2>
            <ul className="mt-3 grid gap-1">
              {related.map((item) => <li key={item.id}><Link className="text-link" href={supportPath(item.id)}>{item.title}</Link></li>)}
            </ul>
          </nav>
        ) : null}
      </div>
      <SupportHelp />
    </main>
  );
}
