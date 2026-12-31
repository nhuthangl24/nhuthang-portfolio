import Link from "next/link";
import type { SiteSettings } from "@/types/portfolio";
import { getVietnamYear } from "@/lib/utils/format";

export function PublicFooter({
  settings,
  isMeZone = false,
}: {
  settings: SiteSettings;
  isMeZone?: boolean;
}) {
  const mainBase = isMeZone ? "https://nhuthangluu.id.vn" : "";
  const meBase = isMeZone ? "" : "https://me.nhuthangluu.id.vn";

  return (
    <footer
      style={{
        borderTop: "1px solid var(--line)",
        background: "var(--surf)",
      }}
    >
      <div className="max-w-[1168px] mx-auto px-6 pt-10 pb-6 flex flex-col gap-7">
        <div className="flex flex-wrap gap-8 justify-between">
          <div className="flex flex-col gap-2 flex-[1_1_320px] max-w-[420px]">
            <Link
              href="/"
              className="inline-flex items-center min-h-[44px] font-display font-bold text-[22px] no-underline hover:no-underline"
              style={{ color: "inherit" }}
            >
              nhuthang<span style={{ color: "var(--acc)" }}>{isMeZone ? ".me" : "."}</span>
            </Link>
            <span style={{ color: "var(--mut)", fontSize: 14, lineHeight: 1.7 }}>
              {isMeZone
                ? "Góc nhỏ sau giờ làm — tâm sự, ảnh và những playlist hay nghe."
                : settings.footerTagline}
            </span>
          </div>

          <div className="flex flex-wrap gap-12">
            <div className="flex flex-col gap-1 min-w-[130px]">
              <b className="text-[14px]">{isMeZone ? "Trang" : "Pages"}</b>
              <a href={`${mainBase}/cv`} style={{ color: "var(--mut)", fontSize: 14, padding: "6px 0" }}>
                CV
              </a>
              <a href={`${mainBase}/projects`} style={{ color: "var(--mut)", fontSize: 14, padding: "6px 0" }}>
                {isMeZone ? "Lab" : "Projects"}
              </a>
              <a href={`${mainBase}/blog`} style={{ color: "var(--mut)", fontSize: 14, padding: "6px 0" }}>
                Blog
              </a>
              <a href={`${mainBase}/contact`} style={{ color: "var(--mut)", fontSize: 14, padding: "6px 0" }}>
                {isMeZone ? "Liên hệ" : "Contact"}
              </a>
            </div>

            <div className="flex flex-col gap-1 min-w-[130px]">
              <b className="text-[14px]">{isMeZone ? "Góc riêng" : "Personal"}</b>
              {settings.showGallery !== false && (
                <a href={`${meBase}/gallery`} style={{ color: "var(--mut)", fontSize: 14, padding: "6px 0" }}>
                  {isMeZone ? "Ảnh" : "Gallery"}
                </a>
              )}
              {settings.showMusic !== false && (
                <a href={`${meBase}/music`} style={{ color: "var(--mut)", fontSize: 14, padding: "6px 0" }}>
                  {isMeZone ? "Nhạc" : "Music"}
                </a>
              )}
              <a href={`${meBase}/thoughts`} style={{ color: "var(--mut)", fontSize: 14, padding: "6px 0" }}>
                {isMeZone ? "Tâm sự" : "Thoughts"}
              </a>
            </div>

            <div className="flex flex-col gap-1 min-w-[130px]">
              <b className="text-[14px]">{isMeZone ? "Kết nối" : "Connect"}</b>
              {settings.githubUrl ? (
                <a
                  href={settings.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: "var(--mut)", fontSize: 14, padding: "6px 0" }}
                >
                  GitHub
                </a>
              ) : (
                <span style={{ color: "var(--mut)", fontSize: 14, padding: "6px 0" }}>GitHub</span>
              )}
              {settings.linkedinUrl ? (
                <a
                  href={settings.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: "var(--mut)", fontSize: 14, padding: "6px 0" }}
                >
                  LinkedIn
                </a>
              ) : (
                <span style={{ color: "var(--mut)", fontSize: 14, padding: "6px 0" }}>LinkedIn</span>
              )}
              {settings.email ? (
                <a
                  href={`mailto:${settings.email}`}
                  style={{ color: "var(--mut)", fontSize: 14, padding: "6px 0" }}
                >
                  Email
                </a>
              ) : (
                <span style={{ color: "var(--mut)", fontSize: 14, padding: "6px 0" }}>Email</span>
              )}
            </div>
          </div>
        </div>

        <div
          className="flex flex-wrap gap-3 justify-between pt-5 text-[13px]"
          style={{ borderTop: "1px solid var(--line)", color: "var(--mut)" }}
        >
          <span>
            © {getVietnamYear()} {settings.displayName}
          </span>
          <Link href="/admin/login" style={{ color: "var(--mut)" }}>
            {isMeZone ? "Đăng nhập" : "Admin"}
          </Link>
        </div>
      </div>
    </footer>
  );
}
