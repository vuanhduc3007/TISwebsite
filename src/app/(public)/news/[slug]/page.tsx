import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AboutBlueprintHero } from "@/components/about-blueprint-hero";
import { ContactFieldNote } from "@/components/contact-field-note";
import { JsonLd } from "@/components/json-ld";
import { SupportTopicCard } from "@/components/support-topic-card";
import { articleNode } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";
import { absoluteUrl, supportPath } from "@/lib/seo/urls";
import { getCompanyInfo, getPublishedSupportTopics } from "@/lib/site-content-repository";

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
  const [{ topics, topic }, company] = await Promise.all([findTopic((await params).slug), getCompanyInfo()]);
  if (!topic) notFound();
  const related = topics.filter((item) => item.id !== topic.id && item.category === topic.category);
  return (
    <main id="content">
      <JsonLd nodes={articleNode({ title: topic.title, description: topic.summary, path: supportPath(topic.id), modified: topic.updatedAt }, absoluteUrl)} />
      <AboutBlueprintHero
        crumbs={[{ label: "Hỗ trợ kỹ thuật", path: "/news" }, { label: topic.title, path: supportPath(topic.id) }]}
        titleId="topic-title" eyebrow="// Hỗ trợ kỹ thuật" title={topic.title} description={topic.summary} signature="" metrics={[]}
      />
      <section className="site-shell section-space pt-10" aria-labelledby="topic-checks">
        <div className="content-panel max-w-4xl">
          <h2 id="topic-checks">Các bước kiểm tra</h2>
          <ol className="mt-6 grid gap-5">
            {topic.checks.map((check, index) => (
              <li className="grid grid-cols-[2.25rem_1fr] items-start gap-4" key={check}>
                <span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--accent-fill)] font-bold text-[var(--on-accent)]" aria-hidden="true">{index + 1}</span>
                <span className="pt-1.5 text-base leading-7">{check}</span>
              </li>
            ))}
          </ol>
          {topic.category === "solar" ? (
            <p className="rounded-[var(--radius-button)] bg-[var(--accent-soft)] p-5">
              <strong>An toàn:</strong> dây DC từ tấm pin vẫn có điện áp cao khi trời sáng, kể cả lúc đã ngắt điện lưới. Không tự tháo giắc, mở inverter hoặc leo mái khi ướt.
            </p>
          ) : null}
        </div>
      </section>

      {related.length ? (
        <section className="site-shell section-space pt-0" aria-labelledby="related-topics">
          <h2 id="related-topics" className="block-heading">Hướng dẫn liên quan</h2>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{related.map((item) => <SupportTopicCard key={item.id} topic={item} />)}</div>
        </section>
      ) : null}

      <ContactFieldNote
        id="contact" label="Hỗ trợ trực tiếp" eyebrow="Bước tiếp theo" title="Đã kiểm tra mà vẫn còn lỗi?"
        description="Gọi hotline hoặc gửi mô tả, kèm ảnh mã lỗi khi kỹ thuật viên liên hệ lại."
        image="/images/projects/bess_facility.jpg" hotline={company.hotline} hotlineLabel="Hotline kỹ thuật" hotlineNote=""
        buttonLabel="Gửi yêu cầu hỗ trợ" buttonHref="/contact"
      />
    </main>
  );
}
