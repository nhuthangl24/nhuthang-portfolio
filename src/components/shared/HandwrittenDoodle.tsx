"use client";

import React, { useEffect, useId, useRef, useState } from "react";

export function InkArrowNote({
  label,
  direction = "left",
}: {
  label: string;
  direction?: "left" | "down";
}) {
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

  if (direction === "down") {
    return (
      <div
        ref={ref}
        className={`inline-flex items-center gap-2 ${writing ? "is-writing" : "is-waiting"}`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 210 38" className="h-[32px] w-auto overflow-visible">
          <defs>
            <mask id={`an-d-t-${uid}`} maskUnits="userSpaceOnUse" x="0" y="0" width="210" height="38">
              <path
                className="ink-nib"
                pathLength={1}
                strokeWidth="36"
                style={{ ["--at" as string]: "0.15s", ["--for" as string]: "0.7s" }}
                d="M 4 18 L 176 18"
              />
            </mask>
            <mask id={`an-d-a-${uid}`} maskUnits="userSpaceOnUse" x="0" y="0" width="210" height="38">
              <path
                className="ink-nib"
                pathLength={1}
                strokeWidth="12"
                style={{ ["--at" as string]: "0.55s", ["--for" as string]: "0.45s" }}
                d="M 170 12 Q 194 16 196 32 M 190 27 L 196 33 L 202 26"
              />
            </mask>
          </defs>
          <g mask={`url(#an-d-t-${uid})`}>
            <text x="2" y="22" className="font-hand text-[20px]" style={{ fill: "var(--acc)" }}>
              {label}
            </text>
          </g>
          <path
            mask={`url(#an-d-a-${uid})`}
            d="M 170 12 Q 194 16 196 32 M 190 27 L 196 33 L 202 26"
            fill="none"
            stroke="var(--acc)"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      className={`inline-flex items-center gap-1.5 ${writing ? "is-writing" : "is-waiting"}`}
    >
      <svg viewBox="0 0 245 34" className="h-[28px] w-auto overflow-visible" aria-hidden="true">
        <defs>
          <mask id={`an-l-a-${uid}`} maskUnits="userSpaceOnUse" x="0" y="0" width="245" height="34">
            <path
              className="ink-nib"
              pathLength={1}
              strokeWidth="12"
              style={{ ["--at" as string]: "0.2s", ["--for" as string]: "0.45s" }}
              d="M 38 18 Q 20 22 6 16 M 12 11 L 5 16 L 12 22"
            />
          </mask>
          <mask id={`an-l-t-${uid}`} maskUnits="userSpaceOnUse" x="0" y="0" width="245" height="34">
            <path
              className="ink-nib"
              pathLength={1}
              strokeWidth="34"
              style={{ ["--at" as string]: "0.45s", ["--for" as string]: "0.75s" }}
              d="M 42 18 L 245 18"
            />
          </mask>
        </defs>
        <path
          mask={`url(#an-l-a-${uid})`}
          d="M 38 18 Q 20 22 6 16 M 12 11 L 5 16 L 12 22"
          fill="none"
          stroke="var(--acc)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <g mask={`url(#an-l-t-${uid})`}>
          <text x="44" y="23" className="font-hand text-[20px]" style={{ fill: "var(--acc)" }}>
            {label}
          </text>
        </g>
      </svg>
    </div>
  );
}

export function BoilingDoodle({
  kind = "sparkle",
  always = false,
  className = "",
  color = "var(--acc)",
}: {
  kind?: "sparkle" | "coffee" | "wave";
  always?: boolean;
  className?: string;
  color?: string;
}) {
  const boilCls = always ? "doodle-boil doodle-boil-always" : "doodle-boil";

  if (kind === "coffee") {
    return (
      <svg
        viewBox="0 0 48 48"
        className={`w-10 h-10 ${boilCls} ${className}`}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <g className="doodle-frame-1">
          <path d="M11 21h19v11a8 8 0 0 1-8 8h-3a8 8 0 0 1-8-8V21Z" />
          <path d="M30 23h4a4 4 0 0 1 0 8h-4" />
          <path d="M16 15c0-3 2-3 2-6M22 15c0-3 2-3 2-6" />
        </g>
        <g className="doodle-frame-2">
          <path d="M10.5 21.5h19.5l-.4 10.5a8 8 0 0 1-7.8 8h-3.2a8 8 0 0 1-8-8l-.1-10.5Z" />
          <path d="M30 23.5h4.2a3.8 3.8 0 0 1 0 7.6H30" />
          <path d="M15.5 15.5c1-2.8-1-3.2 0-6M22.5 15.5c1-2.8-1-3.2 0-6" />
        </g>
        <g className="doodle-frame-3">
          <path d="M11.3 20.8h18.6v11.2a8 8 0 0 1-8 8h-2.8a8 8 0 0 1-7.8-8V20.8Z" />
          <path d="M29.8 22.8h4.2a4.2 4.2 0 0 1 0 8.2h-4.2" />
          <path d="M16.4 14.8c-.8-2.5 1.4-3.2.6-5.8M22 14.8c-.8-2.5 1.4-3.2.6-5.8" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 40 40"
      className={`w-8 h-8 ${boilCls} ${className}`}
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <g className="doodle-frame-1">
        <path d="M20 5l2.8 10.2L33 18l-10.2 2.8L20 31l-2.8-10.2L7 18l10.2-2.8L20 5Z" />
        <path d="M31 7l1 3M8 29l2 2" />
      </g>
      <g className="doodle-frame-2">
        <path d="M20.4 4.6l2.6 10.6L33.4 18l-10.4 2.6L20 31.4l-2.6-10.6L6.6 18l10.6-2.8L20.4 4.6Z" />
        <path d="M31.5 6.5l.6 3.4M7.5 29.5l2.5 1.5" />
      </g>
      <g className="doodle-frame-3">
        <path d="M19.6 5.3l3.1 9.9L32.8 18.2l-10.1 2.9L19.8 30.8l-2.9-9.9L7.2 17.8l9.9-2.7L19.6 5.3Z" />
        <path d="M30.5 7.4l1.4 2.8M8.4 28.6l1.7 2.4" />
      </g>
    </svg>
  );
}
