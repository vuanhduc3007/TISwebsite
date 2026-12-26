import { IconPlus } from "@tabler/icons-react";
import styles from "./about-blueprint-hero.module.css";

export type AboutMetric = {
  label: string;
  value: string;
  detail: string;
  offset?: "none" | "small" | "large";
};

type AboutBlueprintHeroProps = {
  title: string;
  description: string;
  metrics: readonly AboutMetric[];
  eyebrow?: string;
  metricsIntro?: string;
  signature?: string;
  titleId?: string;
  headingLevel?: 1 | 2;
};

export function AboutBlueprintHero({
  title,
  description,
  metrics,
  eyebrow = "// Hồ sơ năng lực",
  metricsIntro = "Thông tin nổi bật",
  signature = "TIS / 2013 — hiện tại",
  titleId = "about-blueprint-title",
  headingLevel = 1
}: AboutBlueprintHeroProps) {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  return (
    <section className={styles.hero} aria-labelledby={titleId}>
      <div className={`${styles.marker} ${styles.markerTop}`} aria-hidden="true">
        <IconPlus size={16} strokeWidth={1.6} />
      </div>
      <div className={`${styles.marker} ${styles.markerBottom}`} aria-hidden="true">
        <IconPlus size={16} strokeWidth={1.6} />
      </div>

      <div className={`site-shell ${styles.shell}`} data-compact={metrics.length === 0 ? "true" : undefined}>
        <div className={`${styles.copy} rise-in`}>
          {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
          <Heading id={titleId} className={styles.title}>{title}</Heading>
          <span className={styles.rule} aria-hidden="true" />
          {description ? <p className={styles.description}>{description}</p> : null}
          {signature ? <p className={styles.signature}>{signature}</p> : null}
        </div>

        {metrics.length > 0 ? <div className={styles.metricsPanel}>
          {metricsIntro ? <p className={styles.metricsIntro}>{metricsIntro}</p> : null}
          <ul className={styles.metrics} aria-label="Thông tin nhanh về TIS">
            {metrics.map((metric, index) => (
              <li className={styles.metric} data-offset={metric.offset ?? "none"} key={index}>
                <span className={styles.metricLabel}>{metric.label}</span>
                <strong className={styles.metricValue}>{metric.value}</strong>
                <span className={styles.metricDetail}>{metric.detail}</span>
              </li>
            ))}
          </ul>
        </div> : null}
      </div>
    </section>
  );
}
