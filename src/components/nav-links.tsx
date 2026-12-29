"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = { label: string; href: string };

export function NavLinks({ items, className }: { items: readonly NavItem[]; className?: string }) {
  const pathname = usePathname();
  return items.map((item) => {
    const current = pathname === item.href ? "page" : item.href !== "/" && pathname.startsWith(`${item.href}/`) ? "true" : undefined;
    return <Link className={className} href={item.href} aria-current={current} key={`${item.href}${item.label}`}>{item.label}</Link>;
  });
}
