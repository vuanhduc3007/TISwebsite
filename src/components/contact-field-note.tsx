import Image from "next/image";
import Link from "next/link";
import { IconArrowUpRight } from "@tabler/icons-react";
import styles from "./contact-field-note.module.css";
import { telHref } from "@/lib/company-settings-contract";

export type ContactFieldNoteProps = {
  id: string;
  label: string;
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  hotline: string | null;
  hotlineLabel: string;
  hotlineNote: string;
  buttonLabel: string;
  buttonHref: string;
};

export function ContactFieldNote({ id, label, eyebrow, title, description, image, hotline, hotlineLabel, hotlineNote, buttonLabel, buttonHref }: ContactFieldNoteProps) {
  const headingId = `${id}-heading`;
  const hasPanel = Boolean(hotline || (buttonLabel && buttonHref));
  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={`${styles.section} home-section reveal`}
      data-section-type="cta"
    >
      {image ? (
        <div className={styles.background} aria-hidden="true">
          <Image
            src={image}
            alt=""
            fill
            sizes="100vw"
            loading="lazy"
            className={styles.backgroundImage}
            unoptimized={image.endsWith(".svg")}
          />
        </div>
      ) : null}
      <div className={styles.scrim} aria-hidden="true" />

      <div className={`site-shell ${styles.shell}`}>
        {label ? (
          <div className={`${styles.meta} ${styles.metaSingle}`} aria-label="Thông tin section">
            <span className={styles.metaLabel}>{label}</span>
          </div>
        ) : null}

        <div className={styles.content}>
          <div className={styles.copy}>
            <span className={styles.bracket} aria-hidden="true" />
            {eyebrow ? <p className={styles.eyebrow}>{eyebrow}</p> : null}
            <h2 id={headingId} className={styles.title}>
              {title}
            </h2>
            {description ? <p className={styles.description}>{description}</p> : null}
          </div>

          {hasPanel ? (
            <aside className={styles.actionPanel} aria-label="Thông tin liên hệ">
              {hotline ? (
                <>
                  <div className={styles.actionHeader}>
                    <p className={styles.actionLabel}>{hotlineLabel}</p>
                    <span className={styles.statusDot} aria-hidden="true" />
                  </div>
                  <a className={styles.phone} href={telHref(hotline)}>
                    {hotline}
                  </a>
                </>
              ) : null}
              {hotlineNote ? <p className={styles.actionDescription}>{hotlineNote}</p> : null}
              {buttonLabel && buttonHref ? (
                <Link className={styles.cta} href={buttonHref}>
                  <span>{buttonLabel}</span>
                  <IconArrowUpRight size={20} stroke={2} aria-hidden="true" />
                </Link>
              ) : null}
            </aside>
          ) : null}
        </div>
      </div>
    </section>
  );
}
