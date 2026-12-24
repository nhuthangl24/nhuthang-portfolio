import Link from "next/link";
import { headers } from "next/headers";
import { HandwritingUnderline } from "@/components/shared/HandwritingGreeting";
import { BoilingDoodle } from "@/components/shared/HandwrittenDoodle";

export default async function NotFound() {
  const hdrs = await headers();
  const host = (hdrs.get("host") || "").toLowerCase();
  const isMeZone = hdrs.get("x-site-zone") === "me" || host.startsWith("me.");

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-6 py-16"
      style={{ background: "var(--bg)", color: "var(--ink)" }}
    >
      <div
        className="w-full max-w-[540px] rounded-[16px] p-8 sm:p-10 flex flex-col gap-5 text-center"
        style={{
          background: "var(--surf)",
          border: "1px solid var(--line)",
        }}
      >
        <div className="flex justify-center">
          <span
            className="font-mono-code text-[12px] font-semibold px-3 py-1 rounded-[8px]"
            style={{ background: "var(--soft)", color: "var(--acc)" }}
          >
            {isMeZone ? "404 · GÓC RIÊNG" : "404 · ROUTE NOT FOUND"}
          </span>
        </div>

        <Link
          href="/"
          className="font-display font-bold text-[24px] no-underline hover:no-underline"
          style={{ color: "var(--ink)" }}
        >
          nhuthang<span style={{ color: "var(--acc)" }}>{isMeZone ? ".me" : "."}</span>
        </Link>

        <div className="flex justify-center">
          <BoilingDoodle kind={isMeZone ? "coffee" : "sparkle"} always />
        </div>
        <h1 className="m-0 font-display font-bold text-[30px] sm:text-[34px] leading-[1.2] tracking-[-0.02em]">
          {isMeZone ? "Góc này chưa có gì rồi" : "Packet dropped along the route"}
        </h1>

        <div className="flex justify-center">
          <HandwritingUnderline width={150} />
        </div>
        <p className="m-0 text-[15px] leading-[1.7]" style={{ color: "var(--mut)" }}>
          {isMeZone
            ? "Trang bạn tìm không tồn tại hoặc đã được cất đi. Quay lại Góc riêng để đọc tâm sự, xem ảnh hoặc nghe nhạc nhé."
            : "The URL you requested could not be found or has been moved. Double-check the address or head back to the homepage."}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold no-underline hover:no-underline"
            style={{
              background: "var(--acc)",
              color: "var(--on)",
              border: "1px solid var(--acc)",
            }}
          >
            {isMeZone ? "Về Góc riêng" : "Back to Home"}
          </Link>

          {isMeZone ? (
            <>
              <Link
                href="/thoughts"
                className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold no-underline hover:no-underline"
                style={{
                  background: "var(--bg)",
                  color: "var(--ink)",
                  border: "1px solid var(--line)",
                }}
              >
                Đọc tâm sự
              </Link>
              <a
                href="https://nhuthangluu.id.vn"
                className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold no-underline hover:no-underline"
                style={{
                  background: "var(--bg)",
                  color: "var(--mut)",
                  border: "1px solid var(--line)",
                }}
              >
                Portfolio ↗
              </a>
            </>
          ) : (
            <>
              <Link
                href="/projects"
                className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold no-underline hover:no-underline"
                style={{
                  background: "var(--bg)",
                  color: "var(--ink)",
                  border: "1px solid var(--line)",
                }}
              >
                View Projects
              </Link>
              <Link
                href="/cv"
                className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold no-underline hover:no-underline"
                style={{
                  background: "var(--bg)",
                  color: "var(--ink)",
                  border: "1px solid var(--line)",
                }}
              >
                View CV
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
