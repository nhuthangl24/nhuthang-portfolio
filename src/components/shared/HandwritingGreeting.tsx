"use client";

import React, { useEffect, useId, useRef, useState } from "react";

export function HandwritingGreeting({ text = "xin chào," }: { text?: string }) {
  const uid = useId().replace(/:/g, "");
  const ref = useRef<HTMLDivElement>(null);
  const [writing, setWriting] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setWriting(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const vw = Math.max(220, Math.round(text.length * 16.8 + 24));
  const lineEnd = Math.min(vw - 12, Math.max(152, Math.round(text.length * 15.2)));
  const midX = Math.round(lineEnd * 0.5);

  return (
    <div ref={ref} className={writing ? "is-writing" : "is-waiting"}>
      <svg
        viewBox={`0 0 ${vw} 52`}
        className="h-[42px] sm:h-[50px] w-auto max-w-full overflow-visible"
        aria-label={text}
      >
        <defs>
          <mask id={`greet-mask-${uid}`} maskUnits="userSpaceOnUse" x="0" y="0" width={vw} height="52">
            <path
              className="ink-nib"
              pathLength={1}
              strokeWidth="52"
              style={{ ["--at" as string]: "0s", ["--for" as string]: "0.95s" }}
              d={`M 0 26 L ${vw} 24`}
            />
          </mask>
          <mask id={`greet-line-${uid}`} maskUnits="userSpaceOnUse" x="0" y="0" width={vw} height="52">
            <path
              className="ink-nib"
              pathLength={1}
              strokeWidth="12"
              style={{ ["--at" as string]: "0.55s", ["--for" as string]: "0.52s" }}
              d={`M 4 44 Q ${midX} 39 ${lineEnd} 43`}
            />
          </mask>
        </defs>

        <g mask={`url(#greet-mask-${uid})`}>
          <text
            x="2"
            y="34"
            className="font-hand text-[38px]"
            style={{ fill: "var(--acc)" }}
          >
            {text}
          </text>
        </g>

        <path
          mask={`url(#greet-line-${uid})`}
          d={`M 4 44 Q ${midX} 39 ${lineEnd} 43`}
          fill="none"
          stroke="var(--acc)"
          strokeWidth="2.2"
          strokeLinecap="round"
          opacity="0.75"
        />
      </svg>
    </div>
  );
}

export function HandwritingUnderline({ width = 140 }: { width?: number }) {
  const uid = useId().replace(/:/g, "");
  const ref = useRef<HTMLDivElement>(null);
  const [writing, setWriting] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setWriting(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`mt-1 ${writing ? "is-writing" : "is-waiting"}`} aria-hidden="true">
      <svg viewBox={`0 0 ${width} 10`} width={width} height="10" className="overflow-visible block">
        <defs>
          <mask id={`ul-${uid}`} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height="10">
            <path
              className="ink-nib"
              pathLength={1}
              strokeWidth="12"
              style={{ ["--at" as string]: "0.1s", ["--for" as string]: "0.55s" }}
              d={`M 2 6 Q ${Math.round(width * 0.5)} 2 ${width - 2} 5`}
            />
          </mask>
        </defs>
        <path
          mask={`url(#ul-${uid})`}
          d={`M 2 6 Q ${Math.round(width * 0.5)} 2 ${width - 2} 5`}
          fill="none"
          stroke="var(--acc)"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.65"
        />
      </svg>
    </div>
  );
}
