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

      {/* Optional Config Snippet (no redundant topology image box) */}
      {lab.configSnippet && lab.configSnippet.trim() && (
        <div className="flex flex-col min-w-0">
          <CodeBlock
            code={lab.configSnippet}
            header={lab.configHeader || "sample config"}
            className="my-0 flex flex-col"
          />
        </div>
      )}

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
