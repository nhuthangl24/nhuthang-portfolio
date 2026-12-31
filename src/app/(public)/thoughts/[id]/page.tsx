import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedThoughtById } from "@/services/firestore";
import { formatFullDate, getMoodLabel } from "@/lib/utils/format";
import { BoilingDoodle, InkArrowNote } from "@/components/shared/HandwrittenDoodle";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const note = await getPublishedThoughtById(id);
  if (!note) return { title: "Không tìm thấy" };
  return {
    title: note.seo?.title || `Tâm sự · ${formatFullDate(note.createdAt)}`,
    description: note.seo?.description || note.content.slice(0, 150),
  };
}

const MOOD_DOT: Record<string, string> = {
  vui: "#E8A317",
  yen: "#3B82F6",
  buon: "#8B5CF6",
};

function renderThoughtInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-semibold" style={{ color: "var(--ink)" }}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <span key={i}>{part}</span>;
  });
}

export default async function ThoughtDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const note = await getPublishedThoughtById(id);
  if (!note) notFound();

  const paragraphs = note.content
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const firstPlain = (paragraphs[0] || "").replace(/^\*\*|\*\*$/g, "").trim();
  const hasLeadLine =
    paragraphs.length >= 3 && firstPlain.length <= 85;
  const leadLine = hasLeadLine ? firstPlain : null;
  const bodyParagraphs = hasLeadLine ? paragraphs.slice(1) : paragraphs;
  const dotColor = MOOD_DOT[note.mood] || "var(--acc)";

  return (
    <div className="flex flex-col gap-6 max-w-[680px] w-full mx-auto">
      <div>
        <Link href="/thoughts" className="font-hand text-[20px]">
          ← Quay lại góc tâm sự
        </Link>
      </div>

      <article className="diary-sheet rounded-[6px_6px_22px_6px] pt-9 pb-8 px-7 sm:pl-14 sm:pr-10 flex flex-col gap-5 mt-2">
        <div aria-hidden="true" className="sticky-tape" />
        <div aria-hidden="true" className="hidden sm:block diary-margin-line" />

        {/* Diary header: date + mood */}
        <header className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-dashed" style={{ borderColor: "var(--line)" }}>
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="inline-block w-2.5 h-2.5 rounded-full"
              style={{ background: dotColor }}
            />
            <span className="font-hand text-[20px]" style={{ color: "var(--mut)" }}>
              {formatFullDate(note.createdAt)}
            </span>
            <span
              className="font-hand text-[17px] px-2.5 py-0.5 rounded-full"
              style={{ background: "var(--soft)", color: "var(--ink)" }}
            >
              {getMoodLabel(note.mood)}
            </span>
          </div>
          <BoilingDoodle kind="coffee" always className="w-8 h-8" />
        </header>

        {/* Note body */}
        <div className="flex flex-col gap-4 pt-1">
          {leadLine && (
            <p
              className="m-0 font-hand text-[25px] sm:text-[27px] leading-[32px]"
              style={{ color: "var(--ink)" }}
            >
              “{leadLine}”
            </p>
          )}

          {bodyParagraphs.map((para, idx) => (
            <p
              key={idx}
              className="m-0 text-[16px] sm:text-[16.5px] leading-[32px] tracking-[0.005em]"
              style={{ color: "var(--ink)" }}
            >
              {renderThoughtInline(para)}
            </p>
          ))}
        </div>

        {note.coverImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={note.coverImage}
            alt="Ảnh kỷ niệm"
            className="w-full rounded-[10px] border mt-2"
            style={{ borderColor: "var(--line)" }}
          />
        )}

        {/* Diary footer sign-off */}
        <footer className="pt-4 mt-1 flex flex-wrap items-center justify-between gap-3">
          <InkArrowNote label="hết rồi, cảm ơn cậu đã đọc" direction="left" />
          <span
            className="font-hand text-[24px] -rotate-2 pr-1 select-none"
            style={{ color: "var(--pen-blue)" }}
          >
            — Thắng
          </span>
        </footer>
      </article>
    </div>
  );
}
