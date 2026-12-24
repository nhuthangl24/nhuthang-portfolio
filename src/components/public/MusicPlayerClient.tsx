"use client";

import React, { useState } from "react";
import type { MusicTrack } from "@/types/portfolio";
import { MusicCardCover } from "@/components/shared/MusicCardCover";

const PAGE_SIZE = 10;

export function MusicPlayerClient({ tracks }: { tracks: MusicTrack[] }) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  if (tracks.length === 0) {
    return (
      <div
        className="rounded-[14px] p-6 text-sm"
        style={{ background: "var(--surf)", border: "1px solid var(--line)", color: "var(--mut)" }}
      >
        Chưa có bài nhạc nào trong kho.
      </div>
    );
  }

  const visibleTracks = tracks.slice(0, visibleCount);
  const remaining = tracks.length - visibleTracks.length;

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-[18px] gap-y-6">
        {visibleTracks.map((track) => (
          <a
            key={track.id}
            href={track.url}
            target="_blank"
            rel="noreferrer"
            className="card-hover group block text-left min-w-0 no-underline hover:no-underline"
            style={{ color: "var(--ink)" }}
          >
            <div className="rounded-[12px] transition-transform duration-300 group-hover:-translate-y-1">
              <MusicCardCover
                source={track.source}
                gradientIndex={track.gradientIndex}
                coverUrl={track.coverUrl}
                title={track.title}
              />
            </div>
            <b className="block pt-2.5 text-[15px] truncate group-hover:underline">{track.title}</b>
            <span className="text-[13px] block truncate" style={{ color: "var(--mut)" }}>
              {track.mood}
            </span>
          </a>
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
            Xem thêm playlist (còn {remaining})
          </button>
        </div>
      )}
    </div>
  );
}
