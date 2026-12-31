"use client";

import React, { useState } from "react";
import type { MusicSource } from "@/types/portfolio";

const GRADIENTS = [
  "linear-gradient(135deg,#1b2a47,#5b6fb5)",
  "linear-gradient(135deg,#3a1f4d,#f29e7a)",
  "linear-gradient(135deg,#6b4226,#e9d3b4)",
  "linear-gradient(135deg,#22333b,#7fa6b5)",
  "linear-gradient(135deg,#14532d,#86efac)",
];

export function MusicCardCover({
  source,
  gradientIndex = 0,
  coverUrl,
  title,
}: {
  source: MusicSource;
  gradientIndex?: number;
  coverUrl?: string;
  title?: string;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const bg = GRADIENTS[Math.abs(gradientIndex) % GRADIENTS.length];
  const showImage = Boolean(coverUrl && failedUrl !== coverUrl);

  return (
    <div
      className="relative aspect-square rounded-[12px] overflow-hidden"
      style={{ background: bg }}
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={coverUrl}
          alt={title || (source === "spotify" ? "Spotify cover" : "YouTube cover")}
          onError={() => {
            if (coverUrl) setFailedUrl(coverUrl);
          }}
          className="absolute inset-0 w-full h-full object-cover"
          loading="lazy"
        />
      ) : (
        <span
          aria-hidden="true"
          className="absolute -right-[8%] -bottom-[8%] w-[62%] aspect-square rounded-full"
          style={{
            background:
              "radial-gradient(circle,#FFE9A8 0 16%,transparent 17%),repeating-radial-gradient(circle,rgba(0,0,0,.55) 0 3px,rgba(0,0,0,.35) 3px 5px)",
          }}
        />
      )}
      <span
        className="absolute left-2.5 top-2.5 font-mono-code font-semibold text-[11px] text-white px-2 py-[3px] rounded-[6px]"
        style={{ background: "rgba(0,0,0,.65)" }}
      >
        {source === "spotify" ? "Spotify" : "YouTube"}
      </span>
    </div>
  );
}
