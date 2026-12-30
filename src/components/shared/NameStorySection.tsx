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
      { threshold: 0.25 }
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
          className="m-0 md:col-span-6 rounded-[14px] p-6 sm:p-7 flex flex-col justify-between gap-5 cursor-pointer card-hover"
          style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
        >
          <div className="flex flex-col gap-2">
            <span
              className="font-mono-code text-[11px] uppercase tracking-[0.08em]"
              style={{ color: "var(--mut)" }}
            >
              Tên tiếng Việt
            </span>
            <div className="pt-1 min-h-[104px] flex items-center">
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
              thách và <em lang="vi">chiến thắng</em> chính mình, lời chúc vững vàng mà cha mẹ gửi gắm.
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

        {/* Card 2: Chinese character "胜" (Shèng) in Mizige calligraphy grid */}
        <figure
          onClick={handleReplay}
          title="Bấm để viết lại chữ Hán"
          className="m-0 md:col-span-6 rounded-[14px] p-6 sm:p-7 flex flex-col justify-between gap-5 cursor-pointer card-hover"
          style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
        >
          <div className="flex flex-col gap-2">
            <span
              className="font-mono-code text-[11px] uppercase tracking-[0.08em]"
              style={{ color: "var(--mut)" }}
            >
              Tên tiếng Trung · chữ Hán
            </span>
            <div className="pt-1 min-h-[104px] flex items-center gap-4">
              {/* Mizige (米字格) Chinese calligraphy square */}
              <svg
                viewBox={ZH_NAME.viewBox}
                className="w-[94px] h-[94px] sm:w-[100px] sm:h-[100px] shrink-0 overflow-visible block"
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

                {/* Mizige practice ruling */}
                <rect
                  x="0"
                  y="0"
                  width="1024"
                  height="1024"
                  rx="44"
                  fill="var(--soft)"
                  fillOpacity="0.45"
                  stroke="var(--pen-red)"
                  strokeOpacity="0.28"
                  strokeWidth="16"
                />
                <path
                  d="M512 0V1024M0 512H1024M24 24L1000 1000M1000 24L24 1000"
                  fill="none"
                  stroke="var(--pen-red)"
                  strokeOpacity="0.16"
                  strokeWidth="11"
                  strokeDasharray="34 28"
                />

                {/* Faint stroke guide underneath */}
                <g opacity="0.12">
                  {ZH_NAME.strokes.map((st, idx) => (
                    <path key={idx} d={st.d} fill="var(--ink)" />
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

              {/* Full Chinese name & radical breakdown badge */}
              <div className="flex flex-col gap-1.5 min-w-0">
                <div className="inline-flex items-center gap-2 flex-wrap">
                  <span
                    lang="zh"
                    className="text-[22px] font-bold tracking-[0.06em] leading-none"
                    style={{ color: "var(--ink)" }}
                  >
                    刘如胜
                  </span>
                  <span
                    lang="zh-Latn"
                    className="font-mono-code text-[12px] px-2 py-0.5 rounded-[6px]"
                    style={{ background: "var(--soft)", color: "var(--mut)" }}
                  >
                    Liú Rúshèng
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[13px]" style={{ color: "var(--mut)" }}>
                  <span className="inline-flex items-center gap-1">
                    <strong lang="zh" style={{ color: "var(--pen-blue)" }}>
                      月
                    </strong>{" "}
                    nguyệt
                  </span>
                  <span>+</span>
                  <span className="inline-flex items-center gap-1">
                    <strong lang="zh" style={{ color: "var(--pen-red)" }}>
                      生
                    </strong>{" "}
                    sinh
                  </span>
                  <span>→</span>
                  <strong lang="zh" style={{ color: "var(--ink)" }}>
                    胜利
                  </strong>
                </div>
              </div>
            </div>
          </div>

          <figcaption className="flex flex-col gap-2">
            <p className="m-0 text-[15px] leading-[1.7]" style={{ color: "var(--mut)" }}>
              Trong tiếng Trung, tên mình viết là{" "}
              <strong lang="zh" style={{ color: "var(--ink)" }}>
                胜
              </strong>
              . Nửa bên trái là bộ{" "}
              <strong lang="zh" style={{ color: "var(--pen-blue)" }}>
                月
              </strong>{" "}
              (<em>nguyệt</em> — bền bỉ qua năm tháng), nửa bên phải là{" "}
              <strong lang="zh" style={{ color: "var(--pen-red)" }}>
                生
              </strong>{" "}
              (<em>sinh</em> — sức sống vươn lên), ghép lại thành <em>chiến thắng</em>.
            </p>
            <p
              className="m-0 font-hand text-[19px] inline-flex items-center gap-2"
              style={{ color: "var(--pen-blue)" }}
            >
              Đọc là “shèng” (thanh 4) với giọng hạ dứt khoát xuống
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

        {/* Card 3: Handle morph Nthangl24 -> Nhu Thang Luu */}
        <figure
          onClick={handleReplay}
          title="Bấm để xem lại nét ghép"
          className="m-0 md:col-span-12 rounded-[14px] p-6 sm:p-7 flex flex-col justify-between gap-5 cursor-pointer card-hover"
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
                className="h-[88px] sm:h-[98px] w-auto max-w-full overflow-visible block"
                role="img"
                aria-label="Nthangl24 biến thành Như Thắng Lưu"
              >
                <defs>
                  {/* Step 1: 2D pen trajectories writing Nthangl24 */}
                  <mask id={`hm-N-${k}`} maskUnits="userSpaceOnUse" x="-20" y="-20" width="130" height="154">
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="28"
                      style={{ ["--at" as string]: "0.20s", ["--for" as string]: "0.38s" }}
                      d={nibs.N}
                    />
                  </mask>
                  <mask id={`hm-t0-${k}`} maskUnits="userSpaceOnUse" x="-25" y="-20" width="80" height="154">
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="24"
                      style={{ ["--at" as string]: "0.56s", ["--for" as string]: "0.16s" }}
                      d={nibs.t0}
                    />
                  </mask>
                  <mask id={`hm-hang-${k}`} maskUnits="userSpaceOnUse" x="-25" y="-20" width="190" height="154">
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="24"
                      style={{ ["--at" as string]: "0.70s", ["--for" as string]: "0.64s" }}
                      d={nibs.hang}
                    />
                  </mask>
                  <mask id={`hm-l0-${k}`} maskUnits="userSpaceOnUse" x="-25" y="-20" width="80" height="154">
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="24"
                      style={{ ["--at" as string]: "1.32s", ["--for" as string]: "0.18s" }}
                      d={nibs.l0}
                    />
                  </mask>
                  <mask id={`hm-24-${k}`} maskUnits="userSpaceOnUse" x="-25" y="-20" width="150" height="154">
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="26"
                      style={{ ["--at" as string]: "1.48s", ["--for" as string]: "0.40s" }}
                      d={nibs.digits24}
                    />
                  </mask>

                  {/* Step 2: 2D pen trajectories unfurling capital T and L while gliding */}
                  <mask id={`hm-T1-${k}`} maskUnits="userSpaceOnUse" x="-25" y="-20" width="105" height="154">
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="28"
                      style={{ ["--at" as string]: "2.50s", ["--for" as string]: "0.46s" }}
                      d={nibs.T1}
                    />
                  </mask>
                  <mask id={`hm-L1-${k}`} maskUnits="userSpaceOnUse" x="-25" y="-20" width="110" height="154">
                    <path
                      className="ink-nib"
                      pathLength={1}
                      strokeWidth="28"
                      style={{ ["--at" as string]: "2.46s", ["--for" as string]: "0.48s" }}
                      d={nibs.L1}
                    />
                  </mask>

                  {/* Step 3: 2D pen trajectories writing missing "hư", accents "˘´", and "ưu" in red pen */}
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

                <line
                  x1="0"
                  y1={HANDLE_MORPH.baselineY}
                  x2={HANDLE_MORPH.viewWidth}
                  y2={HANDLE_MORPH.baselineY}
                  stroke="var(--line)"
                  strokeWidth="1"
                  strokeDasharray="4 4"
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

                {/* 3. Connected cursive "hang" glides right with organic wave stagger */}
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

                {/* 4. "l" leads the glide slightly earlier (2.26s) and unfurls into capital "L" */}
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
          </div>

          <figcaption className="flex flex-col gap-2">
            <p className="m-0 text-[15px] leading-[1.7] max-w-[780px]" style={{ color: "var(--mut)" }}>
              Từ GitHub, hostname router/switch trong phòng lab cho tới dấu nhắc terminal mỗi tối,
              mình đều quen ký gọn là{" "}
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
              className="m-0 font-hand text-[19px] inline-flex items-center gap-2"
              style={{ color: "var(--pen-blue)" }}
            >
              Thấy cái tên này ở đâu trên mạng thì đích thị là mình đó ✦
            </p>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
