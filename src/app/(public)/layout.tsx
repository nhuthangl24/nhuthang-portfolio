import React, { Suspense } from "react";
import { headers } from "next/headers";
import { getSiteSettings } from "@/services/firestore";
import { PublicHeader } from "@/components/public/PublicHeader";
import { PublicFooter } from "@/components/public/PublicFooter";

async function PublicShell({ children }: { children: React.ReactNode }) {
  const [settings, hdrs] = await Promise.all([getSiteSettings(), headers()]);
  const isMeZone = hdrs.get("x-site-zone") === "me";

  return (
    <div className="flex flex-col min-h-screen">
      <PublicHeader
        allowThemeToggle={settings.allowThemeToggle}
        showGallery={settings.showGallery !== false}
        showMusic={settings.showMusic !== false}
        isMeZone={isMeZone}
      />
      <div className="w-full max-w-[1168px] mx-auto px-6 flex-1">
        <main className="flex flex-col gap-10 pt-8 pb-16 animate-fade-in">{children}</main>
      </div>
      <PublicFooter settings={settings} isMeZone={isMeZone} />
    </div>
  );
}

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="w-full max-w-[1168px] mx-auto px-6 py-8 flex flex-col gap-6 animate-pulse">
          <div className="h-12 w-48 rounded-[10px]" style={{ background: "var(--soft)" }} />
          <div className="h-64 w-full rounded-[14px]" style={{ background: "var(--soft)" }} />
        </div>
      }
    >
      <PublicShell>{children}</PublicShell>
    </Suspense>
  );
}
