"use client";

import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ThemeToggle } from "@/components/shared/ThemeToggle";

const ADMIN_NAV = [
  { href: "/admin", label: "Tổng quan" },
  { href: "/admin/posts", label: "Bài viết" },
  { href: "/admin/thoughts", label: "Tâm sự" },
  { href: "/admin/lixi", label: "Lì xì Tết 🧧" },
  { href: "/admin/projects", label: "Lab" },
  { href: "/admin/cv", label: "CV" },
  { href: "/admin/music", label: "Âm nhạc" },
  { href: "/admin/comments", label: "Bình luận" },
  { href: "/admin/media", label: "Thư viện" },
  { href: "/admin/settings", label: "Cài đặt" },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin" || pathname === "/admin/dashboard";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className="hidden md:flex md:sticky md:top-0 md:h-screen md:overflow-y-auto flex-col gap-1 w-[240px] shrink-0 px-4 py-5"
        style={{
          background: "var(--surf)",
          borderRight: "1px solid var(--line)",
        }}
      >
        <div className="pb-5">
          <Link
            href="/admin"
            className="inline-flex items-center min-h-[44px] font-display font-bold text-[22px] no-underline hover:no-underline"
            style={{ color: "inherit" }}
          >
            nhuthang<span style={{ color: "var(--acc)" }}>.</span>
            <span className="text-[14px] pl-2 font-normal" style={{ color: "var(--mut)" }}>
              admin
            </span>
          </Link>
        </div>

        {ADMIN_NAV.map((item) => {
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className="px-3.5 py-3 rounded-[10px] text-[15px] no-underline hover:no-underline transition-colors"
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

        <Link href="/" className="px-3.5 pt-6 pb-2 text-[15px]">
          Xem trang web →
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="mt-auto text-left px-3.5 py-3 rounded-[10px] text-[14px] cursor-pointer"
          style={{ color: "var(--mut)" }}
        >
          Đăng xuất
        </button>
      </aside>

      {/* Mobile Top Header & Nav */}
      <div className="md:hidden w-full flex flex-col gap-3 px-4 pt-4">
        <div className="flex justify-between items-center">
          <Link
            href="/admin"
            className="inline-flex items-center min-h-[44px] font-display font-bold text-[22px] no-underline hover:no-underline"
            style={{ color: "inherit" }}
          >
            nhuthang<span style={{ color: "var(--acc)" }}>.</span>
            <span className="text-[13px] pl-2 font-normal" style={{ color: "var(--mut)" }}>
              admin
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[44px] px-3 rounded-[10px] text-xs font-semibold cursor-pointer"
              style={{
                border: "1px solid var(--line)",
                background: "var(--surf)",
                color: "var(--mut)",
              }}
            >
              Đăng xuất
            </button>
            <ThemeToggle />
          </div>
        </div>
        <nav className="flex gap-1.5 overflow-x-auto pb-1">
          {ADMIN_NAV.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className="shrink-0 text-center px-3 py-2.5 rounded-[10px] text-[13px] no-underline hover:no-underline"
                style={{
                  background: active ? "var(--acc)" : "var(--soft)",
                  color: active ? "var(--on)" : "var(--ink)",
                  fontWeight: active ? 600 : 400,
                }}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/"
            className="shrink-0 text-center px-3 py-2.5 rounded-[10px] text-[13px] no-underline hover:no-underline"
            style={{ background: "var(--soft)", color: "var(--ink)" }}
          >
            Web
          </Link>
        </nav>
      </div>
    </>
  );
}
