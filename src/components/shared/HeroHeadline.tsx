"use client";

import React, { useEffect, useRef } from "react";
import { annotate } from "rough-notation";

const TARGET_NAMES = ["Như Thắng", "Nhu Thang"];

export function HeroHeadline({ text }: { text: string }) {
  const spanRef = useRef<HTMLSpanElement>(null);
  const annotationRef = useRef<ReturnType<typeof annotate> | null>(null);

  const matchedName = TARGET_NAMES.find((n) => text.includes(n));

  useEffect(() => {
    const el = spanRef.current;
    if (!el) return;

    const annotation = annotate(el, {
      type: "highlight",
      color: "rgba(147, 197, 253, 0.55)",
      animationDuration: 420,
      multiline: true,
      padding: [2, 6],
    });
    annotationRef.current = annotation;

    return () => {
      annotation.remove();
      annotationRef.current = null;
    };
  }, [text]);

  if (!matchedName) {
    return (
      <h1 className="m-0 font-display font-bold text-[36px] sm:text-[60px] leading-[1.15] tracking-[-0.02em]">
        {text}
      </h1>
    );
  }

  const idx = text.indexOf(matchedName);
  const before = text.slice(0, idx);
  const after = text.slice(idx + matchedName.length);

  return (
    <h1 className="m-0 font-display font-bold text-[36px] sm:text-[60px] leading-[1.15] tracking-[-0.02em]">
      {before}
      <span
        ref={spanRef}
        onMouseEnter={() => annotationRef.current?.show()}
        onMouseLeave={() => annotationRef.current?.hide()}
        onClick={() => {
          const ann = annotationRef.current;
          if (!ann) return;
          if (ann.isShowing()) ann.hide();
          else ann.show();
        }}
        className="relative inline-block cursor-pointer transition-colors duration-200 underline decoration-2 underline-offset-[6px]"
        style={{ textDecorationColor: "color-mix(in srgb, var(--acc) 45%, transparent)" }}
      >
        {matchedName}
      </span>
      {after}
    </h1>
  );
}
