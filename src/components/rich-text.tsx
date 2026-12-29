import { Fragment, type ReactNode } from "react";

const URL_PATTERN = /(https:\/\/[^\s<>"]*[^\s<>".,;:)])/g;

// Editors type plain text; an https:// address in it becomes a link that shows
// only the site name, so a cited source stays readable on a phone.
function withLinks(value: string): ReactNode[] {
  return value.split(URL_PATTERN).map((part, index) => {
    if (index % 2 === 0) return part;
    let host: string;
    try { host = new URL(part).hostname.replace(/^www\./, ""); } catch { return part; }
    return <a key={index} className="text-[var(--accent)] underline underline-offset-4" href={part} rel="noopener">{host}</a>;
  });
}

export function RichText({ value, className }: { value: string; className?: string }) {
  if (!value) return null;
  return value.split(/\n{2,}/).map((paragraph, index) => (
    <p key={index} className={className}>
      {paragraph.split("\n").map((line, lineIndex) => (
        <Fragment key={lineIndex}>{lineIndex > 0 ? <br /> : null}{withLinks(line)}</Fragment>
      ))}
    </p>
  ));
}
