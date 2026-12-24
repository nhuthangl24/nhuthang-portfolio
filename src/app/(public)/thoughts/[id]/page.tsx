import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedThoughtById } from "@/services/firestore";
import { formatFullDate, getMoodLabel } from "@/lib/utils/format";
import { HandwritingUnderline } from "@/components/shared/HandwritingGreeting";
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

export default async function ThoughtDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const note = await getPublishedThoughtById(id);
  if (!note) notFound();

  return (
    <div className="flex flex-col gap-6 max-w-[680px] w-full mx-auto">
      <div>
        <Link href="/thoughts">← Góc tâm sự</Link>
      </div>

      <div
        className="rounded-[14px] p-8 flex flex-col gap-5"
        style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
      >
        <div className="flex items-center gap-3">
          <span className="font-mono-code text-[13px]" style={{ color: "var(--acc)" }}>
            {formatFullDate(note.createdAt)} · {getMoodLabel(note.mood)}
          </span>
          <BoilingDoodle kind="coffee" always className="w-8 h-8" />
        </div>
        <HandwritingUnderline width={150} />
        <div className="flex flex-col gap-3">
          {note.content
            .split(/\n{2,}/)
            .filter(Boolean)
            .map((para, idx) => (
              <p
                key={idx}
                className="m-0 font-normal text-[16px] sm:text-[17px] leading-[1.65] whitespace-pre-line"
              >
                {para}
              </p>
            ))}
        </div>
        <InkArrowNote label="hết rồi, cảm ơn đã đọc" direction="left" />
        {note.coverImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={note.coverImage}
            alt="Ảnh kỷ niệm"
            className="w-full rounded-[12px] border"
            style={{ borderColor: "var(--line)" }}
          />
        )}
      </div>
    </div>
  );
}
