"use client";

import React, { useEffect, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";

export function NavigationProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (
        !href ||
        href.startsWith("http") ||
        href.startsWith("mailto:") ||
        href.startsWith("#") ||
        anchor.target === "_blank"
      ) {
        return;
      }
      if (href !== pathname) {
        setVisible(true);
        setProgress(35);
      }
    };

    document.addEventListener("click", handleClick);
    return () => document.removeEventListener("click", handleClick);
  }, [pathname]);

  useEffect(() => {
    if (!visible) return;
    const t1 = setTimeout(() => setProgress(80), 120);
    return () => clearTimeout(t1);
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    const t0 = setTimeout(() => setProgress(100), 10);
    const t = setTimeout(() => {
      setVisible(false);
      setProgress(0);
    }, 220);
    return () => {
      clearTimeout(t0);
      clearTimeout(t);
    };
  }, [pathname, searchParams, visible]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-50 h-[3px] pointer-events-none"
    >
      <div
        className="h-full transition-all duration-200 ease-out"
        style={{
          width: `${progress}%`,
          background: "var(--acc)",
        }}
      />
    </div>
  );
}
