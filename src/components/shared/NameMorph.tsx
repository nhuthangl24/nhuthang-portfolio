"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";

const BLUE = "#2B35B8";
const RED = "#E0314B";
const FONT = "var(--font-great-vibes), 'Brush Script MT', cursive";

const SRC = "nthangl24";
const TGT = "Nhu Thang Luu";

// source index -> target index (letters that travel and snap into place)
const MOVE: Record<number, number> = { 0: 0, 1: 4, 2: 5, 3: 6, 4: 7, 5: 8, 6: 10 };
// source indexes that fade away (the digits)
const VANISH = [7, 8];
// target indexes that are missing in the handle and get written in
const APPEAR = [1, 2, 11, 12];

const colorOfTarget = (j: number) => (j >= 10 ? RED : BLUE);

type Metrics = { src: number[]; tgt: number[]; width: number };

/**
 * The handle "nthangl24" turns into "Nhu Thang Luu":
 * letters that already exist slide to their new spot (and change case/colour),
 * the digits fade away, and the missing letters appear in place.
 * Click / tap to flip back and forth.
 */
export function NameMorph({ className = "" }: { className?: string }) {
  const rootRef = useRef<HTMLButtonElement>(null);
  const srcRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const tgtRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const rulerRef = useRef<HTMLSpanElement>(null);
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [named, setNamed] = useState(false);
  const [started, setStarted] = useState(false);

  useLayoutEffect(() => {
    let cancelled = false;
    const measure = () => {
      const ruler = rulerRef.current;
      if (!ruler || cancelled) return;
      const fs = parseFloat(getComputedStyle(ruler).fontSize) || 64;
      const src = srcRefs.current.map((el) => (el ? el.offsetLeft / fs : 0));
      const tgt = tgtRefs.current.map((el) => (el ? el.offsetLeft / fs : 0));
      const last = tgtRefs.current[TGT.length - 1];
      const width = last ? (last.offsetLeft + last.offsetWidth) / fs : 8;
      setMetrics({ src, tgt, width });
    };
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    if (fonts?.ready) fonts.ready.then(measure);
    else measure();
    window.addEventListener("resize", measure);
    return () => {
      cancelled = true;
      window.removeEventListener("resize", measure);
    };
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setStarted(true);
          observer.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!started) return;
    const t = setTimeout(() => setNamed(true), 1300);
    return () => clearTimeout(t);
  }, [started]);

  const ease = "cubic-bezier(0.22, 1, 0.36, 1)";
  const dur = "0.95s";

  return (
    <button
      ref={rootRef}
      type="button"
      onClick={() => setNamed((v) => !v)}
      aria-label="Nhu Thang Luu"
      title="Click to flip"
      className={`relative block border-0 p-0 bg-transparent cursor-pointer select-none text-left ${className}`}
      style={{
        fontSize: "clamp(46px, 11vw, 72px)",
        fontFamily: FONT,
        lineHeight: 1.5,
        fontVariantLigatures: "none",
        fontKerning: "none",
        fontFeatureSettings: '"liga" 0, "clig" 0, "calt" 0, "kern" 0',
      }}
    >
      {/* hidden ruler used to measure where each letter sits */}
      <span
        ref={rulerRef}
        aria-hidden="true"
        className="absolute invisible whitespace-pre pointer-events-none"
        style={{ left: 0, top: 0 }}
      >
        <span className="block">
          {SRC.split("").map((c, i) => (
            <span
              key={`ms-${i}`}
              ref={(el) => {
                srcRefs.current[i] = el;
              }}
            >
              {c}
            </span>
          ))}
        </span>
        <span className="block">
          {TGT.split("").map((c, i) => (
            <span
              key={`mt-${i}`}
              ref={(el) => {
                tgtRefs.current[i] = el;
              }}
            >
              {c}
            </span>
          ))}
        </span>
      </span>

      <span
        aria-hidden="true"
        className="relative block whitespace-pre"
        style={{
          width: `${metrics ? metrics.width + 0.2 : 6}em`,
          height: "1.5em",
          visibility: metrics ? "visible" : "hidden",
        }}
      >
        {metrics && (
          <>
            {/* letters that travel */}
            {Object.entries(MOVE).map(([si, tj], order) => {
              const i = Number(si);
              const j = tj;
              const from = SRC[i];
              const to = TGT[j];
              const changes = from !== to;
              const x = named ? metrics.tgt[j] : metrics.src[i];
              const delay = `${order * 45}ms`;
              return (
                <span
                  key={`mv-${i}`}
                  className="absolute left-0 top-0 motion-reduce:!transition-none"
                  style={{
                    transform: `translateX(${x}em)`,
                    transition: `transform ${dur} ${ease} ${delay}`,
                  }}
                >
                  <span
                    className="motion-reduce:!transition-none"
                    style={{
                      color: BLUE,
                      opacity: changes && named ? 0 : 1,
                      transition: `opacity 0.5s ease ${delay}`,
                    }}
                  >
                    {from}
                  </span>
                  {changes && (
                    <span
                      className="absolute left-0 top-0 motion-reduce:!transition-none"
                      style={{
                        color: colorOfTarget(j),
                        opacity: named ? 1 : 0,
                        transition: `opacity 0.5s ease ${delay}`,
                      }}
                    >
                      {to}
                    </span>
                  )}
                </span>
              );
            })}

            {/* digits fade away */}
            {VANISH.map((i, k) => (
              <span
                key={`va-${i}`}
                className="absolute left-0 top-0 motion-reduce:!transition-none"
                style={{
                  color: BLUE,
                  transform: `translate(${metrics.src[i]}em, ${named ? "-0.18em" : "0em"})`,
                  opacity: named ? 0 : 1,
                  transition: `transform 0.7s ${ease} ${k * 60}ms, opacity 0.5s ease ${k * 60}ms`,
                }}
              >
                {SRC[i]}
              </span>
            ))}

            {/* missing letters appear in place */}
            {APPEAR.map((j, k) => {
              const d = named ? 450 + k * 110 : 0;
              return (
                <span
                  key={`ap-${j}`}
                  className="absolute left-0 top-0 motion-reduce:!transition-none"
                  style={{
                    color: colorOfTarget(j),
                    transform: `translate(${metrics.tgt[j]}em, ${named ? "0em" : "0.2em"})`,
                    opacity: named ? 1 : 0,
                    transition: `transform 0.8s ${ease} ${d}ms, opacity 0.6s ease ${d}ms`,
                  }}
                >
                  {TGT[j]}
                </span>
              );
            })}
          </>
        )}
      </span>
    </button>
  );
}
