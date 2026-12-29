import { IconMail, IconMapPin, IconPhone, IconPlus } from "@tabler/icons-react";
import { ContactForm } from "@/components/contact-form";
import styles from "./contact-blueprint.module.css";

export type ContactMetricIcon = "map-pin" | "phone" | "mail";

export type ContactMetric = {
  label: string;
  value: string;
  icon: ContactMetricIcon;
  href?: string;
  offset?: "none" | "small" | "large";
};

type ContactBlueprintProps = {
  id?: string;
  eyebrow?: string;
  formEyebrow?: string;
  formTitle?: string;
  headingLevel?: 1 | 2;
  title: string;
  description: string;
  legalName: string;
  motto: string;
  formDescription: string;
  hotline: string;
  prefill?: string;
  metrics: readonly ContactMetric[];
};

const iconMap: Record<ContactMetricIcon, typeof IconMapPin> = {
  "map-pin": IconMapPin,
  phone: IconPhone,
  mail: IconMail
};

export function ContactBlueprint({
  id = "contact",
  eyebrow = "// Kết nối với Công ty TIS",
  formEyebrow = "Kênh tiếp nhận",
  formTitle = "Bắt đầu từ thông tin thực tế",
  headingLevel = 1,
  title,
  description,
  legalName,
  motto,
  formDescription,
  hotline,
  prefill,
  metrics
}: ContactBlueprintProps) {
  const Heading = headingLevel === 1 ? "h1" : "h2";
  const titleId = `${id}-title`;
  return (
    <section id={id} className={styles.hero} aria-labelledby={titleId} data-section-type="contactForm">
      <div className={`${styles.marker} ${styles.markerTop}`} aria-hidden="true">
        <IconPlus size={16} strokeWidth={1.6} />
      </div>

      <div className={`site-shell ${styles.shell}`}>
        <div className={`${styles.copy} reveal`}>
          {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
          <Heading id={titleId} className={styles.title}>{title}</Heading>
          <span className={styles.rule} aria-hidden="true" />
          {description ? <p className={styles.description}>{description}</p> : null}
          {legalName ? <p className={styles.legalName}>{legalName}</p> : null}
          {motto ? <p className={styles.motto}>{motto}</p> : null}

          <ul className={styles.metrics} aria-label="Thông tin liên hệ">
            {metrics.map((metric) => {
              const Icon = iconMap[metric.icon];
              const value = metric.href ? (
                <a className={styles.metricValue} href={metric.href}>
                  {metric.value}
                </a>
              ) : (
                <span className={styles.metricValue}>{metric.value}</span>
              );

              return (
                <li className={styles.metric} data-offset={metric.offset ?? "none"} key={metric.label}>
                  <span className={styles.metricLabel}>{metric.label}</span>
                  {value}
                  <Icon className={styles.metricIcon} size={19} strokeWidth={1.7} aria-hidden="true" />
                </li>
              );
            })}
          </ul>
        </div>

        <div className={`${styles.formPanel} reveal`}>
          <div className={styles.formHeader}>
            <p className={styles.formEyebrow}>{formEyebrow}</p>
            <span className={styles.formIndex}>01 / 01</span>
          </div>
          {formTitle ? <h2 className={styles.formTitle}>{formTitle}</h2> : null}
          {formDescription ? <p className={styles.formDescription}>{formDescription}</p> : null}
          <ContactForm hotline={hotline} prefill={prefill} />
        </div>
      </div>
    </section>
  );
}
