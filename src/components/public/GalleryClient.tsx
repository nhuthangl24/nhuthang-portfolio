"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { MediaItem } from "@/types/portfolio";
import { formatShortDate } from "@/lib/utils/format";

const ROTATIONS = ["-rotate-2", "rotate-[1.5deg]", "-rotate-1", "-rotate-[1.5deg]"];
const PAGE_SIZE = 12;

function isVideoItem(item: MediaItem): boolean {
  return (
    Boolean(item.mimeType?.startsWith("video/")) ||
    /\.(mp4|webm|mov|ogv)(\?|#|$)/i.test(item.url || "")
  );
}

function withVideoPreviewFrame(url: string): string {
  if (!url || url.includes("#")) return url;
  return `${url}#t=0.001`;
}

export function GalleryClient({ images }: { images: MediaItem[] }) {
  const [selected, setSelected] = useState<MediaItem | null>(null);
  const [filter, setFilter] = useState<"all" | "image" | "video">("all");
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
        Chưa có ảnh hoặc video nào trong thư viện.
      </div>
    );
  }

  const videoCount = images.filter(isVideoItem).length;
  const imageCount = images.length - videoCount;

  const filteredItems = images.filter((item) => {
    if (filter === "video") return isVideoItem(item);
    if (filter === "image") return !isVideoItem(item);
    return true;
  });

  const visibleImages = filteredItems.slice(0, visibleCount);
  const remaining = filteredItems.length - visibleImages.length;

  return (
    <>
      {videoCount > 0 && imageCount > 0 && (
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "all", label: `Tất cả (${images.length})` },
              { key: "image", label: `Ảnh (${imageCount})` },
              { key: "video", label: `Video (${videoCount})` },
            ] as const
          ).map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setFilter(tab.key);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="px-3.5 py-1.5 rounded-full text-[13px] font-semibold cursor-pointer transition-colors"
                style={{
                  background: active ? "var(--acc)" : "var(--surf)",
                  color: active ? "var(--on)" : "var(--ink)",
                  border: `1px solid ${active ? "var(--acc)" : "var(--line)"}`,
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8">
        {visibleImages.map((item, idx) => {
          const isVideo = isVideoItem(item);
          return (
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
                <div className="relative w-full aspect-square overflow-hidden bg-slate-900">
                  {isVideo ? (
                    <>
                      <video
                        src={withVideoPreviewFrame(item.url)}
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        onMouseEnter={(e) => {
                          e.currentTarget.play().catch(() => {});
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.pause();
                          e.currentTarget.currentTime = 0.001;
                        }}
                        className="w-full h-full object-cover"
                      />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold text-white bg-black/65 backdrop-blur-sm pointer-events-none"
                      >
                        <svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor">
                          <path d="M2.5 1.8L10.2 6L2.5 10.2V1.8Z" />
                        </svg>
                        Video
                      </span>
                    </>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.url}
                      alt={item.caption || item.name}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  )}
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
          );
        })}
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
            Xem thêm (còn {remaining})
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
              {isVideoItem(selected) ? (
                <video
                  key={selected.id}
                  src={selected.url}
                  controls
                  autoPlay
                  playsInline
                  className="w-full max-h-[75vh] object-contain bg-black"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={selected.url}
                  alt={selected.caption || selected.name}
                  className="w-full max-h-[75vh] object-contain bg-black"
                />
              )}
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
