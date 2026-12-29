"use client";

import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef } from "react";
import { IconMenu2, IconX } from "@tabler/icons-react";

// A <details> element, so the menu opens before (or without) JavaScript.
export function MobileMenu({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const pathname = usePathname();

  useEffect(() => { ref.current?.removeAttribute("open"); }, [pathname]);
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !ref.current?.open) return;
      ref.current.removeAttribute("open");
      ref.current.querySelector("summary")?.focus();
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, []);

  return (
    <details className="mobile-menu" ref={ref}>
      <summary className="icon-button" aria-label="Mở hoặc đóng menu">
        <IconMenu2 className="menu-open" size={22} stroke={1.8} aria-hidden="true" />
        <IconX className="menu-close" size={22} stroke={1.8} aria-hidden="true" />
      </summary>
      {children}
    </details>
  );
}
