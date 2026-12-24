"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { ThoughtNote } from "@/types/portfolio";
import { formatShortDate, getMoodLabel } from "@/lib/utils/format";

const PAGE_SIZE = 9;

export function ThoughtsClient({ thoughts }: { thoughts: ThoughtNote[] }) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  if (thoughts.length === 0) {
    return (
      <div
        className="rounded-[14px] p-6 text-sm"
        style={{ background: "var(--surf)", border: "1px solid var(--line)", color: "var(--mut)" }}
      >
        Chưa có dòng tâm sự nào được công khai.
      </div>
    );
  }

  const visibleThoughts = thoughts.slice(0, visibleCount);
  const remaining = thoughts.length - visibleThoughts.length;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {visibleThoughts.map((n) => (
          <Link
            key={n.id}
            href={`/thoughts/${n.id}`}
            className="card-hover rounded-[14px] p-7 min-h-[200px] flex flex-col justify-between gap-4 no-underline hover:no-underline"
            style={{
              background: "var(--surf)",
              border: "1px solid var(--line)",
              color: "var(--ink)",
            }}
          >
            <div className="flex flex-col gap-4">
              <span className="font-mono-code text-[12px]" style={{ color: "var(--acc)" }}>
                {formatShortDate(n.createdAt)} · {getMoodLabel(n.mood)}
              </span>
              <p className="m-0 font-medium text-[16px] leading-[1.7] line-clamp-6 whitespace-pre-line">
                {n.content}
              </p>
            </div>
            <span className="text-xs font-semibold" style={{ color: "var(--acc)" }}>
              Đọc tiếp →
            </span>
            {n.coverImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={n.coverImage}
                alt="Ảnh đính kèm"
                className="w-full h-36 object-cover rounded-[10px]"
              />
            )}
          </Link>
        ))}
      </div>

      {remaining > 0 && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
            className="inline-flex items-center justify-center min-h-[44px] px-6 rounded-[10px] text-[14px] font-semibold cursor-pointer transition-opacity hover:opacity-90"
            style={{
              background: "var(--surf)",
              color: "var(--ink)",
              border: "1px solid var(--line)",
            }}
          >
            Xem thêm tâm sự (còn {remaining})
          </button>
        </div>
      )}
    </div>
  );
}
