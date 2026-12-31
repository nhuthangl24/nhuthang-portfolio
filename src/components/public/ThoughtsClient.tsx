"use client";

import React, { useState } from "react";
import Link from "next/link";
import type { ThoughtNote } from "@/types/portfolio";
import { formatShortDate, getMoodLabel } from "@/lib/utils/format";

const PAGE_SIZE = 9;

const MOOD_DOT: Record<string, string> = {
  vui: "#E8A317",
  yen: "#3B82F6",
  buon: "#8B5CF6",
};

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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
        {visibleThoughts.map((n) => {
          const paras = n.content
            .split(/\n+/)
            .map((p) => p.replace(/\*\*([^*]+)\*\*/g, "$1").trim())
            .filter(Boolean);
          const hasLead = paras.length >= 3 && paras[0].length <= 75;
          const lead = hasLead ? paras[0] : null;
          const previewText = (hasLead ? paras.slice(1) : paras).join("\n\n");

          return (
            <Link
              key={n.id}
              href={`/thoughts/${n.id}`}
              className="diary-sheet card-hover relative rounded-[4px_4px_20px_4px] pt-8 pb-6 px-6 min-h-[230px] flex flex-col justify-between gap-4 no-underline hover:no-underline"
              style={{ color: "var(--ink)" }}
            >
              <div aria-hidden="true" className="sticky-tape" />

              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="inline-block w-2 h-2 rounded-full"
                    style={{ background: MOOD_DOT[n.mood] || "var(--acc)" }}
                  />
                  <span className="font-hand text-[17px]" style={{ color: "var(--mut)" }}>
                    {formatShortDate(n.createdAt)} · {getMoodLabel(n.mood)}
                  </span>
                </div>

                {lead && (
                  <p className="m-0 font-hand text-[21px] leading-[1.35]" style={{ color: "var(--ink)" }}>
                    “{lead}”
                  </p>
                )}

                <p
                  className="m-0 text-[15px] leading-[1.75] line-clamp-5 whitespace-pre-line"
                  style={{ color: "var(--mut)" }}
                >
                  {previewText}
                </p>
              </div>

              {n.coverImage && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={n.coverImage}
                  alt="Ảnh đính kèm"
                  className="w-full h-36 object-cover rounded-[8px]"
                />
              )}

              <div className="flex items-center justify-between pt-1">
                <span className="font-hand text-[18px]" style={{ color: "var(--acc)" }}>
                  Mở trang viết →
                </span>
                <span className="font-hand text-[18px]" style={{ color: "var(--mut)" }}>
                  — Thắng
                </span>
              </div>
            </Link>
          );
        })}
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
