"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { TetBlossomBadge } from "@/components/shared/TetDecorations";

export function PublicHeader({
  allowThemeToggle = true,
  showGallery = true,
  showMusic = true,
  isMeZone = false,
  tetActive = false,
}: {
  allowThemeToggle?: boolean;
  showGallery?: boolean;
  showMusic?: boolean;
  isMeZone?: boolean;
  tetActive?: boolean;
}) {
  const MAIN_NAV_ITEMS = [
    { href: "/", label: "Home", mobileLabel: "Home", external: false },
    { href: "/cv", label: "CV", mobileLabel: "CV", external: false },
    { href: "/projects", label: "Projects", mobileLabel: "Projects", external: false },
    { href: "/blog", label: "Blog", mobileLabel: "Blog", external: false },
    { href: "/contact", label: "Contact", mobileLabel: "Contact", external: false },
  ];
  const ME_NAV_ITEMS = [
    { href: "/", label: "Góc riêng", mobileLabel: "Góc riêng", external: false },
    { href: "/thoughts", label: "Tâm sự", mobileLabel: "Tâm sự", external: false },
    { href: "/gallery", label: "Ảnh", mobileLabel: "Ảnh", external: false },
    { href: "/music", label: "Nhạc", mobileLabel: "Nhạc", external: false },
    { href: "https://nhuthangluu.id.vn", label: "Portfolio ↗", mobileLabel: "Portfolio", external: true },
  ];

  const navItems = (isMeZone ? ME_NAV_ITEMS : MAIN_NAV_ITEMS).filter((item) => {
    if (item.href === "/gallery" && !showGallery) return false;
    if (item.href === "/music" && !showMusic) return false;
    return true;
  });
  const pathname = usePathname();
  const [hideMobileTabs, setHideMobileTabs] = useState(false);
  const lastYRef = useRef(0);
  const lockUntilRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const now = Date.now();
      const y = window.scrollY;
      if (now < lockUntilRef.current) {
        lastYRef.current = y;
        return;
      }

      if (y <= 16) {
        setHideMobileTabs((prev) => {
          if (prev) lockUntilRef.current = now + 320;
          return false;
        });
      } else if (y > lastYRef.current + 20 && y > 100) {
        setHideMobileTabs((prev) => {
          if (!prev) lockUntilRef.current = now + 320;
          return true;
        });
      } else if (y < lastYRef.current - 24) {
        setHideMobileTabs((prev) => {
          if (prev) lockUntilRef.current = now + 320;
          return false;
        });
      }
      lastYRef.current = y;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header
      className="sticky top-0 z-40 w-full backdrop-blur-md transition-colors duration-200"
      style={{
        background: "color-mix(in srgb, var(--bg) 86%, transparent)",
        borderBottom: "1px solid var(--line)",
      }}
    >
      <div className="w-full max-w-[1168px] mx-auto px-6 py-3 sm:py-3.5">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center min-h-[44px] font-display font-bold text-[22px] tracking-tight no-underline hover:no-underline"
            style={{ color: "inherit" }}
          >
            nhuthang<span style={{ color: "var(--acc)" }}>{isMeZone ? ".me" : "."}</span>
            {tetActive && <TetBlossomBadge variant={isMeZone ? "peach" : "mai"} />}
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden sm:flex flex-wrap items-center gap-1" aria-label="Điều hướng chính">
            {navItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="px-3.5 py-2.5 rounded-[10px] text-[15px] no-underline hover:no-underline transition-all duration-150"
                  style={
                    active
                      ? { background: "var(--soft)", color: "var(--ink)", fontWeight: 600 }
                      : { color: "var(--mut)" }
                  }
                >
                  {item.label}
                </Link>
              );
            })}
            {allowThemeToggle && <ThemeToggle />}
          </nav>

          {/* Mobile theme toggle */}
          <div className="sm:hidden flex items-center gap-2">
            {allowThemeToggle && <ThemeToggle />}
          </div>
        </div>

        {/* Mobile Nav bar: auto-hides on scroll down, reappears on scroll up */}
        <nav
          className={`sm:hidden flex gap-1 overflow-x-auto transition-all duration-200 ease-out ${
            hideMobileTabs ? "max-h-0 opacity-0 pt-0 pointer-events-none" : "max-h-14 opacity-100 pt-2"
          }`}
          aria-label="Điều hướng di động"
        >
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex-1 min-w-fit flex justify-center items-center min-h-[40px] px-2.5 rounded-[10px] text-[14px] no-underline hover:no-underline whitespace-nowrap transition-all duration-150"
                style={
                  active
                    ? { background: "var(--soft)", color: "var(--ink)", fontWeight: 600 }
                    : { color: "var(--mut)" }
                }
              >
                {item.mobileLabel}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
