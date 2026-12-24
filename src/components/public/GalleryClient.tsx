"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { MediaItem } from "@/types/portfolio";
import { formatShortDate } from "@/lib/utils/format";

const ROTATIONS = ["-rotate-2", "rotate-[1.5deg]", "-rotate-1", "-rotate-[1.5deg]"];
const PAGE_SIZE = 12;

export function GalleryClient({ images }: { images: MediaItem[] }) {
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  if (images.length === 0) {
    return (
      <div
        className="rounded-[14px] p-6 text-sm"
        style={{ background: "var(--surf)", border: "1px solid var(--line)", color: "var(--mut)" }}
      >
        Chưa có ảnh nào trong thư viện.
      </div>
    );
  }

  const visibleImages = images.slice(0, visibleCount);
  const remaining = images.length - visibleImages.length;

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8">
        {visibleImages.map((item, idx) => (
          <div key={item.id} className="relative w-full max-w-[300px] mx-auto my-3">
            <button
              type="button"
              onClick={() => setSelected(item)}
              className={`sticky-hover w-full bg-[#FDFCF8] p-3 pb-3.5 border-0 cursor-pointer text-left block ${
                ROTATIONS[idx % ROTATIONS.length]
              }`}
              style={{
                boxShadow: "0 1px 3px rgba(0,0,0,.18), 0 22px 34px -22px rgba(0,0,0,.6)",
              }}
            >
              <div className="w-full aspect-square overflow-hidden bg-slate-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.url}
                  alt={item.caption || item.name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="pt-2.5 text-center text-[#2A2620] font-hand text-[20px] leading-[1.3]">
                {item.caption || item.name.replace(/\.[^.]+$/, "")}
                <br />
                <span className="text-[14px] text-[#7A6F5C]">
                  {formatShortDate(item.createdAt)}
                </span>
              </div>
            </button>
            <div
              aria-hidden="true"
              className="absolute -top-[11px] left-1/2 w-[84px] h-[24px] -ml-[42px] -rotate-3 pointer-events-none"
              style={{ background: "rgba(214,196,150,.75)" }}
            />
          </div>
        ))}
      </div>

      {remaining > 0 && (
        <div className="flex justify-center pt-4">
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
            Xem thêm ảnh (còn {remaining})
          </button>
        </div>
      )}

      {typeof document !== "undefined" &&
        selected &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="max-w-3xl w-full rounded-[14px] overflow-hidden shadow-2xl"
              style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={selected.url}
                alt={selected.caption || selected.name}
                className="w-full max-h-[75vh] object-contain bg-black"
              />
              <div className="px-5 py-3.5 flex items-center justify-between gap-4">
                <span className="font-hand text-xl">
                  {selected.caption || selected.name.replace(/\.[^.]+$/, "")}
                </span>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-3.5 py-1.5 rounded-[8px] text-sm font-semibold cursor-pointer"
                  style={{
                    background: "var(--soft)",
                    color: "var(--ink)",
                  }}
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
