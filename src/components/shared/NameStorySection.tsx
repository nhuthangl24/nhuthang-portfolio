"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { HANDLE_MORPH, VI_NAME, ZH_NAME } from "@/components/shared/namePaths";
import { HandwritingUnderline } from "@/components/shared/HandwritingGreeting";
import { BoilingDoodle } from "@/components/shared/HandwrittenDoodle";

export function NameStorySection() {
  const uid = useId().replace(/:/g, "");
  const sectionRef = useRef<HTMLElement>(null);
  const [writing, setWriting] = useState(false);
  const [replayKey, setReplayKey] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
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

  const handleReplay = () => {
    setWriting(false);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setReplayKey((prev) => prev + 1);
        setWriting(true);
      });
    });
  };

  const stateCls = writing ? "is-writing" : "is-waiting";
  const k = `${uid}-${replayKey}`;
  const { pos, nibs } = HANDLE_MORPH;

  return (
    <section ref={sectionRef} className="py-2">
      <div
        key={replayKey}
        className={`grid grid-cols-1 md:grid-cols-12 gap-y-10 md:gap-x-10 lg:gap-x-14 items-start ${stateCls}`}
      >
        {/* ================= LEFT COLUMN: HEADER + VIETNAMESE NAME + REPLAY ================= */}
        <div className="md:col-span-5 flex flex-col gap-7">
          {/* Section Title */}
          <div className="flex flex-col gap-1.5">
            <span
              className="font-mono-code font-semibold text-[13px]"
              style={{ color: "var(--acc)" }}
            >
              CÁI TÊN
            </span>
            <div className="flex items-center gap-2.5">
              <h2 className="m-0 font-display font-bold text-[30px] leading-[1.3]">
                Chuyện cái tên
              </h2>
              <BoilingDoodle kind="sparkle" always />
            </div>
            <HandwritingUnderline width={145} />
          </div>

          {/* Piece 1: Vietnamese Name "Thắng" on tactile tilted slip */}
          <figure className="m-0 flex flex-col gap-4">
            <div
              onClick={handleReplay}
              title="Bấm để viết lại"
              className="practice-sheet -rotate-[1.6deg] hover:rotate-0 hover:-translate-y-0.5 cursor-pointer w-fit max-w-full rounded-[6px] px-7 pt-5 pb-3.5 ml-0.5"
            >
              {/* Tiny golden star sticker at top-right corner */}
              <span
                aria-hidden="true"
                className="absolute -top-3 -right-2.5 rotate-12 pointer-events-none"
                style={{ color: "#E8A317" }}
              >
                <svg width="24" height="24" viewBox="-18 -18 36 36">
                  <path
                    d="M 0 -15 L 4 -4.5 L 15 -4 L 6 2.8 L 9.2 13.8 L 0 7.2 L -9.2 13.8 L -6 2.8 L -15 -4 L -4 -4.5 Z"
                    fill="rgba(232,163,23,0.22)"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>

              <svg
                viewBox={`0 0 ${VI_NAME.viewWidth} ${VI_NAME.viewHeight}`}
                className="h-[84px] sm:h-[92px] w-auto max-w-full overflow-visible block"
                role="img"
                aria-label="Thắng"
              >
                <defs>
                  <mask
                    id={`vi-T-${k}`}
                    maskUnits="userSpaceOnUse"
                    x="-20"
                    y="-20"
                    width={VI_NAME.viewWidth + 40}
                    height={VI_NAME.viewHeight + 40}
                  >
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="28"
                      style={{ ["--at" as string]: "0.08s", ["--for" as string]: "0.42s" }}
                      d={VI_NAME.nibs.T}
                    />
                  </mask>
                  <mask
                    id={`vi-hang-${k}`}
                    maskUnits="userSpaceOnUse"
                    x="-20"
                    y="-20"
                    width={VI_NAME.viewWidth + 40}
                    height={VI_NAME.viewHeight + 40}
                  >
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="24"
                      style={{ ["--at" as string]: "0.48s", ["--for" as string]: "0.92s" }}
                      d={VI_NAME.nibs.hang}
                    />
                  </mask>
                  <mask
                    id={`vi-breve-${k}`}
                    maskUnits="userSpaceOnUse"
                    x="-20"
                    y="-20"
                    width={VI_NAME.viewWidth + 40}
                    height={VI_NAME.viewHeight + 40}
                  >
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="18"
                      style={{ ["--at" as string]: "1.44s", ["--for" as string]: "0.24s" }}
                      d={VI_NAME.nibs.breve}
                    />
                  </mask>
                  <mask
                    id={`vi-acute-${k}`}
                    maskUnits="userSpaceOnUse"
                    x="-20"
                    y="-20"
                    width={VI_NAME.viewWidth + 40}
                    height={VI_NAME.viewHeight + 40}
                  >
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="18"
                      style={{ ["--at" as string]: "1.70s", ["--for" as string]: "0.24s" }}
                      d={VI_NAME.nibs.acute}
                    />
                  </mask>
                </defs>

                {/* Subtle handwriting paper ruling */}
                <line
                  x1="-10"
                  y1="14"
                  x2={VI_NAME.viewWidth + 10}
                  y2="14"
                  stroke="rgba(59, 130, 246, 0.18)"
                  strokeWidth="1"
                />
                <line
                  x1="-10"
                  y1="44"
                  x2={VI_NAME.viewWidth + 10}
                  y2="44"
                  stroke="rgba(59, 130, 246, 0.2)"
                  strokeWidth="1"
                  strokeDasharray="3.5 3.5"
                />
                <line
                  x1="-10"
                  y1={VI_NAME.baselineY}
                  x2={VI_NAME.viewWidth + 10}
                  y2={VI_NAME.baselineY}
                  stroke="rgba(224, 49, 75, 0.3)"
                  strokeWidth="1.1"
                />

                {/* Faint trace guide */}
                <g opacity="0.1">
                  <path d={VI_NAME.T} fill="var(--ink)" />
                  <path d={VI_NAME.hang} fill="var(--ink)" />
                  <path d={VI_NAME.breve} fill="var(--ink)" />
                  <path d={VI_NAME.acute} fill="var(--ink)" />
                </g>

                <g mask={`url(#vi-T-${k})`}>
                  <path d={VI_NAME.T} fill="var(--pen-blue)" />
                </g>
                <g mask={`url(#vi-hang-${k})`}>
                  <path d={VI_NAME.hang} fill="var(--pen-blue)" />
                </g>
                <g mask={`url(#vi-breve-${k})`}>
                  <path d={VI_NAME.breve} fill="var(--pen-blue)" />
                </g>
                <g mask={`url(#vi-acute-${k})`}>
                  <path d={VI_NAME.acute} fill="var(--pen-red)" />
                </g>
              </svg>
            </div>

            <figcaption className="flex flex-col gap-1.5 max-w-[360px]">
              <span
                className="font-mono-code text-[11px] uppercase tracking-[0.08em]"
                style={{ color: "var(--mut)" }}
              >
                Tên tiếng Việt
              </span>
              <p className="m-0 text-[15px] leading-[1.72]" style={{ color: "var(--mut)" }}>
                Tên mình là <strong style={{ color: "var(--ink)" }}>Thắng</strong> (trong{" "}
                <strong style={{ color: "var(--ink)" }}>Lưu Như Thắng</strong>) — nghĩa là vượt qua
                thử thách và <em lang="vi">chiến thắng</em> chính mình, lời chúc vững vàng mà cha mẹ
                gửi gắm.
              </p>
              <p
                className="m-0 font-hand text-[19px] inline-flex items-center gap-2 pt-0.5"
                style={{ color: "var(--pen-red)" }}
              >
                Đọc “thắng” với giọng đi lên ở dấu sắc
                <svg
                  viewBox="0 0 36 22"
                  className="w-[30px] h-[18px] overflow-visible shrink-0"
                  aria-hidden="true"
                >
                  <defs>
                    <mask
                      id={`tone-m-${k}`}
                      maskUnits="userSpaceOnUse"
                      x="-4"
                      y="-4"
                      width="44"
                      height="30"
                    >
                      <path
                        className="ink-nib"
                        pathLength={1}
                        strokeWidth="26"
                        style={{ ["--at" as string]: "1.82s", ["--for" as string]: "0.38s" }}
                        d="M 0 20 L 34 2"
                      />
                    </mask>
                  </defs>
                  <g mask={`url(#tone-m-${k})`}>
                    <path
                      d="M2 19C12 18 22 12 32 3"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M25 3H32V10"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                </svg>
              </p>
            </figcaption>
          </figure>

          {/* Hand-styled replay button */}
          <div>
            <button
              type="button"
              onClick={handleReplay}
              className="btn-interactive inline-flex items-center gap-1.5 px-4 py-1.5 rounded-[22px_18px_24px_19px] font-hand text-[19px] cursor-pointer"
              style={{
                background: "var(--surf)",
                color: "var(--ink)",
                border: "1.5px solid var(--line)",
              }}
            >
              Viết lại nét chữ ↻
            </button>
          </div>
        </div>

        {/* ================= RIGHT COLUMN: CHINESE MIZIGE + HANDLE MORPH ================= */}
        <div className="md:col-span-7 flex flex-col gap-10 md:pt-3">
          {/* Piece 2: Chinese Character "胜" (Shèng) — Side-by-side square sheet + story */}
          <figure className="m-0 flex flex-col sm:flex-row sm:items-center gap-6 sm:gap-7">
            <div
              onClick={handleReplay}
              title="Bấm để viết lại chữ Hán"
              className="practice-sheet rotate-[2.1deg] hover:rotate-0 hover:-translate-y-0.5 cursor-pointer w-[138px] h-[138px] sm:w-[148px] sm:h-[148px] p-2.5 rounded-[6px] shrink-0 ml-1 sm:ml-0"
            >
              {/* Tiny red heart doodle at bottom-left corner */}
              <span
                aria-hidden="true"
                className="absolute -bottom-2.5 -left-2.5 -rotate-12 pointer-events-none"
                style={{ color: "var(--pen-red)" }}
              >
                <svg width="22" height="22" viewBox="0 0 24 24">
                  <path
                    d="M12 20.5C12 20.5 4 15.2 4 9.3C4 6.6 6.1 4.5 8.6 4.5C10.2 4.5 11.4 5.4 12 6.6C12.6 5.4 13.8 4.5 15.4 4.5C17.9 4.5 20 6.6 20 9.3C20 15.2 12 20.5 12 20.5Z"
                    fill="rgba(224,49,75,0.18)"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>

              <svg
                viewBox={ZH_NAME.viewBox}
                className="w-full h-full overflow-visible block"
                role="img"
                aria-label="胜 (shèng)"
              >
                <defs>
                  {ZH_NAME.strokes.map((st, idx) => (
                    <mask
                      key={idx}
                      id={`zh-s-${idx}-${k}`}
                      maskUnits="userSpaceOnUse"
                      x="-80"
                      y="-80"
                      width="1184"
                      height="1184"
                    >
                      <path
                        className="ink-nib"
                        pathLength={1}
                        strokeWidth="195"
                        style={{ ["--at" as string]: st.at, ["--for" as string]: st.dur }}
                        d={st.nib}
                      />
                    </mask>
                  ))}
                </defs>

                {/* Classic red Mizige (米字格) calligraphy square */}
                <rect
                  x="0"
                  y="0"
                  width="1024"
                  height="1024"
                  fill="none"
                  stroke="var(--pen-red)"
                  strokeOpacity="0.38"
                  strokeWidth="14"
                />
                <path
                  d="M512 0V1024M0 512H1024M0 0L1024 1024M1024 0L0 1024"
                  fill="none"
                  stroke="var(--pen-red)"
                  strokeOpacity="0.22"
                  strokeWidth="9"
                  strokeDasharray="30 24"
                />

                {/* Faint red trace guide underneath */}
                <g opacity="0.14">
                  {ZH_NAME.strokes.map((st, idx) => (
                    <path key={idx} d={st.d} fill="var(--pen-red)" />
                  ))}
                </g>

                {/* Animated brush strokes: 月 (blue) + 生 (red) */}
                {ZH_NAME.strokes.map((st, idx) => (
                  <g key={idx} mask={`url(#zh-s-${idx}-${k})`}>
                    <path
                      d={st.d}
                      fill={st.part === "moon" ? "var(--pen-blue)" : "var(--pen-red)"}
                    />
                  </g>
                ))}
              </svg>
            </div>

            <figcaption className="flex flex-col gap-1.5 flex-1 min-w-0">
              <span
                className="font-mono-code text-[11px] uppercase tracking-[0.08em]"
                style={{ color: "var(--mut)" }}
              >
                Tên tiếng Trung · <span lang="zh">刘如胜</span> (Liú Rúshèng)
              </span>
              <p className="m-0 text-[15px] leading-[1.72]" style={{ color: "var(--mut)" }}>
                Trong tiếng Trung, chữ{" "}
                <strong lang="zh" style={{ color: "var(--ink)" }}>
                  胜
                </strong>{" "}
                có nửa trái là bộ{" "}
                <strong lang="zh" style={{ color: "var(--pen-blue)" }}>
                  月
                </strong>{" "}
                (<em>nguyệt</em> — bền bỉ qua năm tháng), nửa phải là{" "}
                <strong lang="zh" style={{ color: "var(--pen-red)" }}>
                  生
                </strong>{" "}
                (<em>sinh</em> — sức sống vươn lên), ghép lại mang nghĩa <em>chiến thắng</em> (
                <span lang="zh">胜利</span>).
              </p>
              <p
                className="m-0 font-hand text-[19px] inline-flex items-center gap-2 pt-0.5"
                style={{ color: "var(--pen-red)" }}
              >
                Trong tiếng Trung đọc là “shèng” với giọng hạ xuống
                <svg
                  viewBox="0 0 36 22"
                  className="w-[30px] h-[18px] overflow-visible shrink-0"
                  aria-hidden="true"
                >
                  <defs>
                    <mask
                      id={`tone-zh-${k}`}
                      maskUnits="userSpaceOnUse"
                      x="-4"
                      y="-4"
                      width="44"
                      height="30"
                    >
                      <path
                        className="ink-nib"
                        pathLength={1}
                        strokeWidth="26"
                        style={{ ["--at" as string]: "2.32s", ["--for" as string]: "0.38s" }}
                        d="M 0 2 L 34 20"
                      />
                    </mask>
                  </defs>
                  <g mask={`url(#tone-zh-${k})`}>
                    <path
                      d="M3 3C12 5 22 11 32 19"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M25 19H32V12"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                </svg>
              </p>
            </figcaption>
          </figure>

          {/* Piece 3: Handle morph Nthangl24 -> Như Thắng Lưu on wide practice strip */}
          <figure className="m-0 flex flex-col gap-4">
            <div
              onClick={handleReplay}
              title="Bấm để xem lại nét ghép"
              className="practice-sheet -rotate-[0.9deg] hover:rotate-0 hover:-translate-y-0.5 cursor-pointer w-fit max-w-full rounded-[6px] px-6 sm:px-7 pt-5 pb-3.5"
            >
              {/* Tiny blue sparkle doodle at top-right corner */}
              <span
                aria-hidden="true"
                className="absolute -top-2.5 -right-2 rotate-12 pointer-events-none"
                style={{ color: "var(--pen-blue)" }}
              >
                <svg width="22" height="22" viewBox="-16 -16 32 32">
                  <path
                    d="M 0 -13 Q 1.4 -1.6 13 0 Q 1.4 1.6 0 13 Q -1.4 1.6 -13 0 Q -1.4 -1.6 0 -13 Z"
                    fill="rgba(43,74,203,0.18)"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>

              <svg
                viewBox={`0 0 ${HANDLE_MORPH.viewWidth} ${HANDLE_MORPH.viewHeight}`}
                preserveAspectRatio="xMinYMid meet"
                className="h-[76px] sm:h-[88px] w-auto max-w-full overflow-visible block"
                role="img"
                aria-label="Nthangl24 biến thành Như Thắng Lưu"
              >
                <defs>
                  <mask
                    id={`hm-N-${k}`}
                    maskUnits="userSpaceOnUse"
                    x="-20"
                    y="-20"
                    width="130"
                    height="154"
                  >
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="28"
                      style={{ ["--at" as string]: "0.20s", ["--for" as string]: "0.38s" }}
                      d={nibs.N}
                    />
                  </mask>
                  <mask
                    id={`hm-t0-${k}`}
                    maskUnits="userSpaceOnUse"
                    x="-25"
                    y="-20"
                    width="80"
                    height="154"
                  >
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="24"
                      style={{ ["--at" as string]: "0.56s", ["--for" as string]: "0.16s" }}
                      d={nibs.t0}
                    />
                  </mask>
                  <mask
                    id={`hm-hang-${k}`}
                    maskUnits="userSpaceOnUse"
                    x="-25"
                    y="-20"
                    width="190"
                    height="154"
                  >
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="24"
                      style={{ ["--at" as string]: "0.70s", ["--for" as string]: "0.64s" }}
                      d={nibs.hang}
                    />
                  </mask>
                  <mask
                    id={`hm-l0-${k}`}
                    maskUnits="userSpaceOnUse"
                    x="-25"
                    y="-20"
                    width="80"
                    height="154"
                  >
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="24"
                      style={{ ["--at" as string]: "1.32s", ["--for" as string]: "0.18s" }}
                      d={nibs.l0}
                    />
                  </mask>
                  <mask
                    id={`hm-24-${k}`}
                    maskUnits="userSpaceOnUse"
                    x="-25"
                    y="-20"
                    width="150"
                    height="154"
                  >
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="26"
                      style={{ ["--at" as string]: "1.48s", ["--for" as string]: "0.40s" }}
                      d={nibs.digits24}
                    />
                  </mask>

                  <mask
                    id={`hm-T1-${k}`}
                    maskUnits="userSpaceOnUse"
                    x="-25"
                    y="-20"
                    width="105"
                    height="154"
                  >
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="28"
                      style={{ ["--at" as string]: "2.50s", ["--for" as string]: "0.46s" }}
                      d={nibs.T1}
                    />
                  </mask>
                  <mask
                    id={`hm-L1-${k}`}
                    maskUnits="userSpaceOnUse"
                    x="-25"
                    y="-20"
                    width="110"
                    height="154"
                  >
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="28"
                      style={{ ["--at" as string]: "2.46s", ["--for" as string]: "0.48s" }}
                      d={nibs.L1}
                    />
                  </mask>

                  <mask
                    id={`hm-hu-${k}`}
                    maskUnits="userSpaceOnUse"
                    x="-20"
                    y="-20"
                    width={HANDLE_MORPH.viewWidth + 40}
                    height="154"
                  >
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="24"
                      style={{ ["--at" as string]: "2.84s", ["--for" as string]: "0.58s" }}
                      d={nibs.hu}
                    />
                  </mask>
                  <mask
                    id={`hm-accents-${k}`}
                    maskUnits="userSpaceOnUse"
                    x="-20"
                    y="-20"
                    width={HANDLE_MORPH.viewWidth + 40}
                    height="154"
                  >
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="20"
                      style={{ ["--at" as string]: "3.42s", ["--for" as string]: "0.32s" }}
                      d={nibs.thangAccents}
                    />
                  </mask>
                  <mask
                    id={`hm-uu-${k}`}
                    maskUnits="userSpaceOnUse"
                    x="-20"
                    y="-20"
                    width={HANDLE_MORPH.viewWidth + 40}
                    height="154"
                  >
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="24"
                      style={{ ["--at" as string]: "3.74s", ["--for" as string]: "0.56s" }}
                      d={nibs.uu}
                    />
                  </mask>
                </defs>

                {/* Subtle 3-line handwriting ruling */}
                <line
                  x1="-10"
                  y1="14"
                  x2={HANDLE_MORPH.viewWidth + 10}
                  y2="14"
                  stroke="rgba(59, 130, 246, 0.18)"
                  strokeWidth="1"
                />
                <line
                  x1="-10"
                  y1="44"
                  x2={HANDLE_MORPH.viewWidth + 10}
                  y2="44"
                  stroke="rgba(59, 130, 246, 0.2)"
                  strokeWidth="1"
                  strokeDasharray="3.5 3.5"
                />
                <line
                  x1="-10"
                  y1={HANDLE_MORPH.baselineY}
                  x2={HANDLE_MORPH.viewWidth + 10}
                  y2={HANDLE_MORPH.baselineY}
                  stroke="rgba(224, 49, 75, 0.3)"
                  strokeWidth="1.1"
                />

                {/* 1. Anchor "N" */}
                <g mask={`url(#hm-N-${k})`}>
                  <path d={HANDLE_MORPH.N} fill="var(--pen-blue)" />
                </g>

                {/* 2. "t" glides smoothly right and writes into capital "T" */}
                <g transform={`translate(${pos.x0_t}, 0)`}>
                  <g
                    className="ink-slide"
                    style={{
                      ["--dx" as string]: `${(pos.x1_T - pos.x0_t).toFixed(2)}px`,
                      ["--slide-at" as string]: "2.32s",
                      ["--slide-for" as string]: "780ms",
                    }}
                  >
                    <g className="ink-shed" style={{ ["--shed-at" as string]: "2.36s" }}>
                      <g mask={`url(#hm-t0-${k})`}>
                        <path d={HANDLE_MORPH.t0} fill="var(--pen-blue)" />
                      </g>
                    </g>
                    <g mask={`url(#hm-T1-${k})`}>
                      <path d={HANDLE_MORPH.T1} fill="var(--pen-blue)" />
                    </g>
                  </g>
                </g>

                {/* 3. Connected cursive "hang" glides right */}
                <g transform={`translate(${pos.x0_hang}, 0)`}>
                  <g
                    className="ink-slide"
                    style={{
                      ["--dx" as string]: `${(pos.x1_hang - pos.x0_hang).toFixed(2)}px`,
                      ["--slide-at" as string]: "2.32s",
                      ["--slide-for" as string]: "780ms",
                    }}
                  >
                    <g mask={`url(#hm-hang-${k})`}>
                      <path d={HANDLE_MORPH.hang} fill="var(--pen-blue)" />
                    </g>
                  </g>
                </g>

                {/* 4. "l" glides right and unfurls into capital "L" */}
                <g transform={`translate(${pos.x0_l}, 0)`}>
                  <g
                    className="ink-slide"
                    style={{
                      ["--dx" as string]: `${(pos.x1_L - pos.x0_l).toFixed(2)}px`,
                      ["--slide-at" as string]: "2.26s",
                      ["--slide-for" as string]: "780ms",
                    }}
                  >
                    <g className="ink-shed" style={{ ["--shed-at" as string]: "2.32s" }}>
                      <g mask={`url(#hm-l0-${k})`}>
                        <path d={HANDLE_MORPH.l0} fill="var(--pen-blue)" />
                      </g>
                    </g>
                    <g mask={`url(#hm-L1-${k})`}>
                      <path d={HANDLE_MORPH.L1} fill="var(--pen-blue)" />
                    </g>
                  </g>
                </g>

                {/* 5. Digits "24" gently float up and dissolve */}
                <g transform={`translate(${pos.x0_24}, 0)`}>
                  <g className="ink-leaves" style={{ ["--leave-at" as string]: "2.24s" }}>
                    <g mask={`url(#hm-24-${k})`}>
                      <path d={HANDLE_MORPH.digits24} fill="var(--pen-blue)" />
                    </g>
                  </g>
                </g>

                {/* 6. Missing letters "hư", accents "˘´" on Thắng, and "ưu" written in red ink */}
                <g mask={`url(#hm-hu-${k})`}>
                  <path d={HANDLE_MORPH.hu} fill="var(--pen-red)" />
                </g>
                <g mask={`url(#hm-accents-${k})`}>
                  <path d={HANDLE_MORPH.thangAccents} fill="var(--pen-red)" />
                </g>
                <g mask={`url(#hm-uu-${k})`}>
                  <path d={HANDLE_MORPH.uu} fill="var(--pen-red)" />
                </g>
              </svg>
            </div>

            <figcaption className="flex flex-col gap-1.5 max-w-[500px]">
              <span
                className="font-mono-code text-[11px] uppercase tracking-[0.08em]"
                style={{ color: "var(--mut)" }}
              >
                Từ handle trên mạng thành họ tên
              </span>
              <p className="m-0 text-[15px] leading-[1.72]" style={{ color: "var(--mut)" }}>
                Từ GitHub, hostname router/switch trong phòng lab cho tới dấu nhắc terminal mỗi
                tối, mình đều quen ký gọn là{" "}
                <strong className="font-mono-code text-[14px]" style={{ color: "var(--ink)" }}>
                  nthangl24
                </strong>{" "}
                — ghép từ <strong style={{ color: "var(--ink)" }}>Như Thắng Lưu</strong> cùng ngày
                sinh{" "}
                <strong className="font-mono-code text-[14px]" style={{ color: "var(--ink)" }}>
                  24
                </strong>
                . Đủ ngắn để gõ nhanh trên dòng lệnh, nhưng nhìn qua vẫn giữ lại dấu ấn riêng của
                mình.
              </p>
              <p
                className="m-0 font-hand text-[19px] inline-flex items-center gap-2 pt-0.5"
                style={{ color: "var(--pen-blue)" }}
              >
                Thấy cái tên này ở đâu trên mạng thì đích thị là mình đó ✦
              </p>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
