import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedProjectBySlug } from "@/services/firestore";
import { CodeBlock } from "@/components/shared/CodeBlock";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lab = await getPublishedProjectBySlug(slug);
  if (!lab) return { title: "Project not found" };
  return {
    title: lab.seo?.title || lab.title,
    description: lab.seo?.description || lab.summary,
    openGraph: {
      title: lab.seo?.title || lab.title,
      description: lab.seo?.description || lab.summary,
      images: lab.thumbnailUrl ? [lab.thumbnailUrl] : undefined,
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const lab = await getPublishedProjectBySlug(slug);
  if (!lab) notFound();

  return (
    <>
      <div>
        <Link href="/projects">← All projects</Link>
      </div>

      <div className="flex flex-col gap-3.5">
        <h1 className="m-0 font-display font-bold text-[34px] sm:text-[44px] leading-[1.2] tracking-[-0.01em]">
          {lab.title}
        </h1>
        <div className="flex flex-wrap gap-2 items-center">
          {lab.technologies.map((tech) => (
            <span
              key={tech}
              className="font-mono-code text-[12px] px-2.5 py-[5px] rounded-[6px] whitespace-nowrap"
              style={{ background: "var(--soft)", color: "var(--ink)" }}
            >
              {tech}
            </span>
          ))}
          {lab.demoUrl && (
            <a
              href={lab.demoUrl}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-semibold ml-2"
            >
              Demo ↗
            </a>
          )}
          {lab.sourceUrl && (
            <a
              href={lab.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="text-sm font-semibold ml-2"
            >
              Source ↗
            </a>
          )}
        </div>
      </div>

      {/* Topology / Image + Config Snippet */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <div
          className="rounded-[14px] p-4 flex items-center justify-center overflow-hidden min-h-[260px]"
          style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
        >
          {lab.thumbnailUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={lab.thumbnailUrl}
              alt={`Topology ${lab.title}`}
              className="w-full max-h-[340px] object-contain rounded-[10px]"
            />
          ) : (
            <svg
              viewBox="0 0 480 420"
              role="img"
              aria-label={`Sơ đồ mạng ${lab.title}`}
              className="w-full h-auto block"
            >
              <path d="M240 40L240 120" style={{ stroke: "var(--mut)" }} strokeWidth="1.5" fill="none" />
              <path d="M240 120L240 205" style={{ stroke: "var(--mut)" }} strokeWidth="1.5" fill="none" />
              <path d="M240 205L120 295" style={{ stroke: "var(--mut)" }} strokeWidth="1.5" fill="none" />
              <path d="M240 205L360 295" style={{ stroke: "var(--mut)" }} strokeWidth="1.5" fill="none" />
              <path d="M120 295L70 380" style={{ stroke: "var(--mut)" }} strokeWidth="1.5" fill="none" />
              <path d="M120 295L190 380" style={{ stroke: "var(--mut)" }} strokeWidth="1.5" fill="none" />
              <path d="M360 295L310 380" style={{ stroke: "var(--mut)" }} strokeWidth="1.5" fill="none" />
              <path d="M360 295L420 380" style={{ stroke: "var(--mut)" }} strokeWidth="1.5" fill="none" />
              {[
                { x: 181, y: 18, w: 118, tx: 240, ty: 45, label: "INTERNET" },
                { x: 181, y: 98, w: 118, tx: 240, ty: 125, label: "FIREWALL" },
                { x: 181, y: 183, w: 118, tx: 240, ty: 210, label: "CORE-SW" },
                { x: 61, y: 273, w: 118, tx: 120, ty: 300, label: "ACCESS-1" },
                { x: 301, y: 273, w: 118, tx: 360, ty: 300, label: "ACCESS-2" },
                { x: 22, y: 358, w: 96, tx: 70, ty: 385, label: "VLAN 10" },
                { x: 142, y: 358, w: 96, tx: 190, ty: 385, label: "VLAN 20" },
                { x: 262, y: 358, w: 96, tx: 310, ty: 385, label: "VLAN 30" },
                { x: 372, y: 358, w: 96, tx: 420, ty: 385, label: "WIFI" },
              ].map((node) => (
                <g key={node.label}>
                  <rect
                    x={node.x}
                    y={node.y}
                    width={node.w}
                    height="44"
                    rx="10"
                    style={{ fill: "var(--surf)", stroke: "var(--acc)" }}
                    strokeWidth="1.5"
                  />
                  <text
                    x={node.tx}
                    y={node.ty}
                    textAnchor="middle"
                    className="font-mono-code font-semibold text-[13px]"
                    style={{ fill: "var(--ink)" }}
                  >
                    {node.label}
                  </text>
                </g>
              ))}
            </svg>
          )}
        </div>

        <div className="flex flex-col min-w-0">
          <CodeBlock
            code={lab.configSnippet || "! No sample config"}
            header={lab.configHeader || "switch · sample config"}
            className="h-full my-0 flex flex-col"
          />
        </div>
      </div>

      {/* 3 Detail Cards */}
      <div className="flex flex-wrap gap-5">
        <div
          className="flex-[1_1_280px] rounded-[14px] p-6"
          style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
        >
          <div className="flex flex-col gap-2.5">
            <h2 className="m-0 font-display font-bold text-[19px] leading-[1.3]">Requirements</h2>
            <span style={{ color: "var(--mut)", fontSize: 15, lineHeight: 1.7 }}>
              {lab.requirement || lab.summary}
            </span>
          </div>
        </div>

        <div
          className="flex-[1_1_280px] rounded-[14px] p-6"
          style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
        >
          <div className="flex flex-col gap-2.5">
            <h2 className="m-0 font-display font-bold text-[19px] leading-[1.3]">Approach</h2>
            <span style={{ color: "var(--mut)", fontSize: 15, lineHeight: 1.7 }}>
              {lab.approach || lab.description}
            </span>
          </div>
        </div>

        <div
          className="flex-[1_1_280px] rounded-[14px] p-6"
          style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
        >
          <div className="flex flex-col gap-2.5">
            <h2 className="m-0 font-display font-bold text-[19px] leading-[1.3]">Key Takeaways</h2>
            <span style={{ color: "var(--mut)", fontSize: 15, lineHeight: 1.7 }}>
              {lab.lesson || "Verify and document configurations before production rollout."}
            </span>
          </div>
        </div>
      </div>

      {(lab.sourceUrl || lab.demoUrl) && (
        <div
          className="rounded-[14px] p-6 flex flex-wrap items-center justify-between gap-4"
          style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
        >
          <div className="flex flex-col gap-1">
            <b className="font-display font-bold text-[18px]">Source &amp; Documentation</b>
            <span className="text-[14px]" style={{ color: "var(--mut)" }}>
              Full setup steps, topology files, and configuration scripts are available in the repository.
            </span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {lab.demoUrl && (
              <a
                href={lab.demoUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center min-h-[42px] px-4 rounded-[10px] text-[14px] font-semibold no-underline hover:no-underline"
                style={{
                  background: "var(--bg)",
                  color: "var(--ink)",
                  border: "1px solid var(--line)",
                }}
              >
                Live Demo ↗
              </a>
            )}
            {lab.sourceUrl && (
              <a
                href={lab.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center min-h-[42px] px-4 rounded-[10px] text-[14px] font-semibold no-underline hover:no-underline"
                style={{
                  background: "var(--acc)",
                  color: "var(--on)",
                  border: "1px solid var(--acc)",
                }}
              >
                View on GitHub ↗
              </a>
            )}
          </div>
        </div>
      )}

      {lab.galleryUrls && lab.galleryUrls.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {lab.galleryUrls.map((url, idx) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={idx}
              src={url}
              alt={`${lab.title} ${idx + 1}`}
              className="w-full rounded-[12px] border"
              style={{ borderColor: "var(--line)" }}
            />
          ))}
        </div>
      )}
    </>
  );
}
