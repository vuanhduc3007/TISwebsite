"use client";

import { IconMoon, IconSun } from "@tabler/icons-react";
import { useEffect, useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

// The saved choice is applied to <html> before first paint by the inline
// script in src/app/layout.tsx; this button only reads and changes it.
export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme === "dark", () => false);

  // The 404 page re-renders <html> in the browser, which drops the attribute the
  // inline script had set.
  useEffect(() => {
    try {
      if (window.localStorage.getItem("tis-theme") === "dark") document.documentElement.dataset.theme = "dark";
    } catch { /* storage blocked: stay with the light theme */ }
  }, []);

  function toggle() {
    const next = dark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    try { window.localStorage.setItem("tis-theme", next); } catch { /* private mode: keep it for this page only */ }
  }

  const label = dark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối";
  return (
    <button className="theme-toggle" type="button" onClick={toggle} aria-label={label} title={label}>
      {dark ? <IconSun size={18} strokeWidth={1.8} aria-hidden="true" /> : <IconMoon size={18} strokeWidth={1.8} aria-hidden="true" />}
    </button>
  );
}
