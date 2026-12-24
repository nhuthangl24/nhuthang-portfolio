"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { HANDLE_MORPH, VI_NAME } from "@/components/shared/namePaths";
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
      { threshold: 0.25 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleReplay = () => {
    setWriting(false);
    requestAnimationFrame(() => {
      setReplayKey((k) => k + 1);
      setWriting(true);
    });
  };

  const stateCls = writing ? "is-writing" : "is-waiting";
  const k = `${uid}-${replayKey}`;
  const { pos } = HANDLE_MORPH;

  return (
    <section ref={sectionRef} className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-3 items-end justify-between">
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

        <button
          type="button"
          onClick={handleReplay}
          className="btn-interactive inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[10px] font-hand text-[18px] cursor-pointer"
          style={{
            background: "var(--surf)",
            color: "var(--ink)",
            border: "1px solid var(--line)",
          }}
        >
          Viết lại nét chữ ↻
        </button>
      </div>

      <div key={replayKey} className={`grid grid-cols-1 md:grid-cols-12 gap-6 ${stateCls}`}>
        {/* Card 1: Vietnamese name "Thắng" + meaning & rising tone */}
        <figure
          onClick={handleReplay}
          title="Bấm để viết lại"
          className="m-0 md:col-span-5 rounded-[14px] p-6 sm:p-7 flex flex-col justify-between gap-5 cursor-pointer card-hover"
          style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
        >
          <div className="flex flex-col gap-2">
            <span
              className="font-mono-code text-[11px] uppercase tracking-[0.08em]"
              style={{ color: "var(--mut)" }}
            >
              Tên tiếng Việt
            </span>
            <div className="pt-1">
              <svg
                viewBox={`0 0 ${VI_NAME.viewWidth} ${VI_NAME.viewHeight}`}
                className="h-[88px] sm:h-[96px] w-auto max-w-full overflow-visible block"
                role="img"
                aria-label="Thắng"
              >
                <defs>
                  <mask
                    id={`vi-T-${k}`}
                    maskUnits="userSpaceOnUse"
                    x="-10"
                    y="-10"
                    width={VI_NAME.viewWidth + 20}
                    height={VI_NAME.viewHeight + 20}
                  >
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="120"
                      style={{ ["--at" as string]: "0.05s", ["--for" as string]: "0.28s" }}
                      d={`M 0 55 L ${VI_NAME.xTEnd + 4} 55`}
                    />
                  </mask>
                  <mask
                    id={`vi-hang-${k}`}
                    maskUnits="userSpaceOnUse"
                    x="-10"
                    y="-10"
                    width={VI_NAME.viewWidth + 20}
                    height={VI_NAME.viewHeight + 20}
                  >
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="130"
                      style={{ ["--at" as string]: "0.32s", ["--for" as string]: "0.62s" }}
                      d={`M ${VI_NAME.xHangStart - 4} 60 L ${VI_NAME.xHangEnd + 6} 60`}
                    />
                  </mask>
                  <mask
                    id={`vi-breve-${k}`}
                    maskUnits="userSpaceOnUse"
                    x="-10"
                    y="-10"
                    width={VI_NAME.viewWidth + 20}
                    height={VI_NAME.viewHeight + 20}
                  >
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="30"
                      style={{ ["--at" as string]: "0.98s", ["--for" as string]: "0.18s" }}
                      d={`M ${VI_NAME.xAccent - 16} 34 L ${VI_NAME.xAccent + 16} 34`}
                    />
                  </mask>
                  <mask
                    id={`vi-acute-${k}`}
                    maskUnits="userSpaceOnUse"
                    x="-10"
                    y="-10"
                    width={VI_NAME.viewWidth + 20}
                    height={VI_NAME.viewHeight + 20}
                  >
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="26"
                      style={{ ["--at" as string]: "1.18s", ["--for" as string]: "0.2s" }}
                      d={`M ${VI_NAME.xAccent - 10} 30 L ${VI_NAME.xAccent + 14} 14`}
                    />
                  </mask>
                </defs>

                {/* delicate ruled notebook baseline */}
                <line
                  x1="0"
                  y1={VI_NAME.baselineY}
                  x2={VI_NAME.viewWidth}
                  y2={VI_NAME.baselineY}
                  stroke="var(--line)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />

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
          </div>

          <figcaption className="flex flex-col gap-2">
            <p className="m-0 text-[15px] leading-[1.7]" style={{ color: "var(--mut)" }}>
              Tên mình là <strong style={{ color: "var(--ink)" }}>Thắng</strong> (trong{" "}
              <strong style={{ color: "var(--ink)" }}>Lưu Như Thắng</strong>) — nghĩa là vượt qua thử
              thách và <em lang="vi">chiến thắng</em> chính mình, lời chúc vững vàng mà ba mẹ gửi gắm.
            </p>
            <p
              className="m-0 font-hand text-[19px] inline-flex items-center gap-2"
              style={{ color: "var(--pen-red)" }}
            >
              Đọc “thắng” với giọng đi lên ở dấu sắc
              <svg
                viewBox="0 0 36 22"
                className="w-[30px] h-[18px] overflow-visible shrink-0"
                aria-hidden="true"
              >
                <defs>
                  <mask id={`tone-m-${k}`} maskUnits="userSpaceOnUse" x="-4" y="-4" width="44" height="30">
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="26"
                      style={{ ["--at" as string]: "1.28s", ["--for" as string]: "0.32s" }}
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

        {/* Card 2: Handle morph Nthangl24 -> Nhu Thang Luu */}
        <figure
          onClick={handleReplay}
          title="Bấm để xem lại nét ghép"
          className="m-0 md:col-span-7 rounded-[14px] p-6 sm:p-7 flex flex-col justify-between gap-5 cursor-pointer card-hover"
          style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
        >
          <div className="flex flex-col gap-2">
            <span
              className="font-mono-code text-[11px] uppercase tracking-[0.08em]"
              style={{ color: "var(--mut)" }}
            >
              Từ handle trên mạng thành họ tên
            </span>
            <div className="pt-1">
              <svg
                viewBox={`0 0 ${HANDLE_MORPH.viewWidth} ${HANDLE_MORPH.viewHeight}`}
                preserveAspectRatio="xMinYMid meet"
                className="h-[88px] sm:h-[96px] w-auto max-w-full overflow-visible block"
                role="img"
                aria-label="Nthangl24 biến thành Nhu Thang Luu"
              >
                <defs>
                  {/* Step 1: initial writing of Nthangl24 (local-space masks so sliding never clips) */}
                  <mask id={`hm-N-${k}`} maskUnits="userSpaceOnUse" x="-10" y="-10" width="110" height="134">
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="130"
                      style={{ ["--at" as string]: "0.25s", ["--for" as string]: "0.22s" }}
                      d="M 0 57 L 86 57"
                    />
                  </mask>
                  <mask id={`hm-t0-${k}`} maskUnits="userSpaceOnUse" x="-15" y="-10" width="60" height="134">
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="130"
                      style={{ ["--at" as string]: "0.47s", ["--for" as string]: "0.10s" }}
                      d="M -6 57 L 28 57"
                    />
                  </mask>
                  <mask id={`hm-hang-${k}`} maskUnits="userSpaceOnUse" x="-15" y="-10" width="170" height="134">
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="130"
                      style={{ ["--at" as string]: "0.57s", ["--for" as string]: "0.34s" }}
                      d="M -8 57 L 140 57"
                    />
                  </mask>
                  <mask id={`hm-l0-${k}`} maskUnits="userSpaceOnUse" x="-15" y="-10" width="60" height="134">
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="130"
                      style={{ ["--at" as string]: "0.91s", ["--for" as string]: "0.10s" }}
                      d="M -8 57 L 28 57"
                    />
                  </mask>
                  <mask id={`hm-24-${k}`} maskUnits="userSpaceOnUse" x="-15" y="-10" width="130" height="134">
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="130"
                      style={{ ["--at" as string]: "1.01s", ["--for" as string]: "0.24s" }}
                      d="M -4 57 L 102 57"
                    />
                  </mask>

                  {/* Step 2: capital T and capital L unfurling as t and l slide into place */}
                  <mask id={`hm-T1-${k}`} maskUnits="userSpaceOnUse" x="-15" y="-10" width="85" height="134">
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="130"
                      style={{ ["--at" as string]: "1.82s", ["--for" as string]: "0.32s" }}
                      d={`M -4 55 L ${pos.w_T1 + 6} 55`}
                    />
                  </mask>
                  <mask id={`hm-L1-${k}`} maskUnits="userSpaceOnUse" x="-15" y="-10" width="90" height="134">
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="130"
                      style={{ ["--at" as string]: "1.86s", ["--for" as string]: "0.34s" }}
                      d={`M -4 55 L ${pos.w_L1 + 6} 55`}
                    />
                  </mask>

                  {/* Step 3: red pen writing missing "hu" and "uu" into the opened gaps */}
                  <mask
                    id={`hm-hu-${k}`}
                    maskUnits="userSpaceOnUse"
                    x="-10"
                    y="-10"
                    width={HANDLE_MORPH.viewWidth + 20}
                    height="134"
                  >
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="130"
                      style={{ ["--at" as string]: "2.22s", ["--for" as string]: "0.44s" }}
                      d={`M ${pos.x1_hu - 6} 57 L ${pos.x1_hu_end + 6} 57`}
                    />
                  </mask>
                  <mask
                    id={`hm-uu-${k}`}
                    maskUnits="userSpaceOnUse"
                    x="-10"
                    y="-10"
                    width={HANDLE_MORPH.viewWidth + 20}
                    height="134"
                  >
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="130"
                      style={{ ["--at" as string]: "2.68s", ["--for" as string]: "0.42s" }}
                      d={`M ${pos.x1_uu - 4} 57 L ${pos.x1_end + 6} 57`}
                    />
                  </mask>
                </defs>

                {/* delicate ruled notebook baseline */}
                <line
                  x1="0"
                  y1={HANDLE_MORPH.baselineY}
                  x2={HANDLE_MORPH.viewWidth}
                  y2={HANDLE_MORPH.baselineY}
                  stroke="var(--line)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />

                {/* 1. Anchor "N" (stays at left) */}
                <g mask={`url(#hm-N-${k})`}>
                  <path d={HANDLE_MORPH.N} fill="var(--pen-blue)" />
                </g>

                {/* 2. "t" slides right and unfurls into capital "T" */}
                <g transform={`translate(${pos.x0_t}, 0)`}>
                  <g
                    className="ink-slide"
                    style={{
                      ["--dx" as string]: `${(pos.x1_T - pos.x0_t).toFixed(2)}px`,
                      ["--slide-at" as string]: "1.70s",
                      ["--slide-for" as string]: "560ms",
                    }}
                  >
                    <g className="ink-shed" style={{ ["--shed-at" as string]: "1.74s" }}>
                      <g mask={`url(#hm-t0-${k})`}>
                        <path d={HANDLE_MORPH.t0} fill="var(--pen-blue)" />
                      </g>
                    </g>
                    <g mask={`url(#hm-T1-${k})`}>
                      <path d={HANDLE_MORPH.T1} fill="var(--pen-blue)" />
                    </g>
                  </g>
                </g>

                {/* 3. Connected cursive "hang" glides right intact */}
                <g transform={`translate(${pos.x0_hang}, 0)`}>
                  <g
                    className="ink-slide"
                    style={{
                      ["--dx" as string]: `${(pos.x1_hang - pos.x0_hang).toFixed(2)}px`,
                      ["--slide-at" as string]: "1.70s",
                      ["--slide-for" as string]: "560ms",
                    }}
                  >
                    <g mask={`url(#hm-hang-${k})`}>
                      <path d={HANDLE_MORPH.hang} fill="var(--pen-blue)" />
                    </g>
                  </g>
                </g>

                {/* 4. "l" slides right and unfurls into capital "L" */}
                <g transform={`translate(${pos.x0_l}, 0)`}>
                  <g
                    className="ink-slide"
                    style={{
                      ["--dx" as string]: `${(pos.x1_L - pos.x0_l).toFixed(2)}px`,
                      ["--slide-at" as string]: "1.70s",
                      ["--slide-for" as string]: "560ms",
                    }}
                  >
                    <g className="ink-shed" style={{ ["--shed-at" as string]: "1.74s" }}>
                      <g mask={`url(#hm-l0-${k})`}>
                        <path d={HANDLE_MORPH.l0} fill="var(--pen-blue)" />
                      </g>
                    </g>
                    <g mask={`url(#hm-L1-${k})`}>
                      <path d={HANDLE_MORPH.L1} fill="var(--pen-blue)" />
                    </g>
                  </g>
                </g>

                {/* 5. Digits "24" lift up and drift away */}
                <g transform={`translate(${pos.x0_24}, 0)`}>
                  <g className="ink-leaves" style={{ ["--leave-at" as string]: "1.66s" }}>
                    <g mask={`url(#hm-24-${k})`}>
                      <path d={HANDLE_MORPH.digits24} fill="var(--pen-blue)" />
                    </g>
                  </g>
                </g>

                {/* 6. Missing letters "hu" and "uu" written in red pen */}
                <g mask={`url(#hm-hu-${k})`}>
                  <path d={HANDLE_MORPH.hu} fill="var(--pen-red)" />
                </g>
                <g mask={`url(#hm-uu-${k})`}>
                  <path d={HANDLE_MORPH.uu} fill="var(--pen-red)" />
                </g>
              </svg>
            </div>
          </div>

          <figcaption className="flex flex-col gap-1.5">
            <p className="m-0 text-[15px] leading-[1.7]" style={{ color: "var(--mut)" }}>
              Trên GitHub và trong các phòng lab mạng, mình hay đặt nickname là{" "}
              <strong className="font-mono-code text-[14px]" style={{ color: "var(--ink)" }}>
                nthangl24
              </strong>{" "}
              — viết tắt từ <strong style={{ color: "var(--ink)" }}>Nhu Thang Luu</strong>. Khi tách
              các chữ cái ra và điền thêm nét bút đỏ còn thiếu, cái tên đầy đủ sẽ hiện ra.
            </p>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
