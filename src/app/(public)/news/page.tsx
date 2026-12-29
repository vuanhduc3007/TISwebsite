import type { Metadata } from "next";
import Link from "next/link";
import { IconArrowRight } from "@tabler/icons-react";
import { PageIntro } from "@/components/page-intro";
import { SupportHelp } from "@/components/support-help";
import type { SupportCategory } from "@/content/support";
import { pageMetadata } from "@/lib/seo/metadata";
import { supportPath } from "@/lib/seo/urls";
import { getPublishedSupportTopics } from "@/lib/site-content-repository";

const DESCRIPTION = "Hướng dẫn kiểm tra inverter không chạy, sản lượng điện mặt trời thấp, chuẩn bị khảo sát mái và xử lý Wi-Fi yếu. Các bước an toàn, làm được tại nhà.";

export const metadata: Metadata = pageMetadata({ title: "Hỗ trợ kỹ thuật điện mặt trời và Wi-Fi", description: DESCRIPTION, path: "/news" });

const GROUPS: readonly { category: SupportCategory; title: string }[] = [
  { category: "solar", title: "Điện mặt trời" },
  { category: "wifi", title: "Mạng Wi-Fi" }
];

export default async function TechnicalSupportPage() {
  const topics = await getPublishedSupportTopics();
  return (
    <main id="content">
      <PageIntro crumbs={[{ label: "Hỗ trợ kỹ thuật", path: "/news" }]} title="Hỗ trợ kỹ thuật" description="Chọn dấu hiệu bạn đang gặp để xem các bước tự kiểm tra an toàn trước khi gọi kỹ thuật viên." />
      <div className="site-shell grid gap-12 pb-16 md:pb-24 lg:grid-cols-2 lg:gap-16">
        {GROUPS.map(({ category, title }) => {
          const group = topics.filter((topic) => topic.category === category);
          if (!group.length) return null;
          return (
            <section id={`${category}-support`} aria-labelledby={`${category}-heading`} key={category}>
              <h2 id={`${category}-heading`} className="mb-5 text-2xl">{title}</h2>
              <ul className="grid gap-4">
                {group.map((topic) => (
                  <li className="panel group relative transition-colors hover:border-[var(--accent)]" key={topic.id}>
                    <h3><Link className="stretched-link" href={supportPath(topic.id)}>{topic.title}</Link></h3>
                    <p className="mt-1.5 text-[var(--ink-muted)]">{topic.summary}</p>
                    <IconArrowRight className="mt-3 text-[var(--accent)] transition-transform group-hover:translate-x-1" size={22} stroke={1.8} aria-hidden="true" />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <SupportHelp />
    </main>
  );
}
