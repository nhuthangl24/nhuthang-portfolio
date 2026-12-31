"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";

interface TetWish {
  seal: string;
  sealReading: string;
  title: string;
  message: string;
}

const TET_WISHES: readonly TetWish[] = [
  {
    seal: "安",
    sealReading: "Bình An",
    title: "Một năm thong thả & bình yên",
    message:
      "Chúc cậu năm mới lòng luôn nhẹ tênh như nắng sớm, đi qua ngày mưa hay ngày nắng đều giữ được sự dịu dàng cho riêng mình.",
  },
  {
    seal: "福",
    sealReading: "Đắc Phúc",
    title: "100% Uptime niềm vui · 0% Packet Loss bình yên",
    message:
      "Chúc mọi kết nối quý giá trong đời cậu luôn thông suốt, không rớt gói yêu thương nào và mọi dự định đều hội tụ nhanh hơn cả OSPF!",
  },
  {
    seal: "胜",
    sealReading: "Chiến Thắng",
    title: "Kiên trì từng bước, chạm tới mục tiêu",
    message:
      "Chúc cậu năm mới đủ bền bỉ để học thêm điều mới, thi đậu mọi chứng chỉ mình nhắm tới và thắng được sự chần chừ của chính mình.",
  },
  {
    seal: "禄",
    sealReading: "Tài Lộc",
    title: "Công việc thuận buồm, lộc về đầy túi",
    message:
      "Chúc năm mới làm đúng việc mình mê, gặp đồng nghiệp tử tế, ca trực nào cũng êm ru xanh đèn và lương thưởng rủng rỉnh.",
  },
  {
    seal: "春",
    sealReading: "Như Ý",
    title: "Gặp đúng người, nở đúng mùa",
    message:
      "Mong năm mới mang đến cho cậu những cuộc gặp gỡ thật lành, những câu chuyện đáng nhớ và luôn có một chốn ấm áp để quay về.",
  },
  {
    seal: "喜",
    sealReading: "Hỷ Lạc",
    title: "Ít nghĩ ngợi lại, cười nhiều hơn nha",
    message:
      "Những chuyện chưa kịp làm của năm cũ cứ nhẹ nhàng khép lại. Năm mới không cần hoàn hảo ngay, cứ từ từ tốt hơn mỗi ngày là giỏi lắm rồi!",
  },
];

const TET_WISHES_EN: readonly TetWish[] = [
  {
    seal: "福",
    sealReading: "Good Fortune",
    title: "100% Uptime Joy · 0% Packet Loss Peace",
    message:
      "May every meaningful connection in your year stay rock-solid, every link stay green, and every goal converge faster than OSPF.",
  },
  {
    seal: "安",
    sealReading: "Serenity",
    title: "A Calm & Steady Year Ahead",
    message:
      "Wishing you quiet mornings, clear thoughts through busy shifts, and gentle days whether the forecast brings sunshine or rain.",
  },
  {
    seal: "胜",
    sealReading: "Victory",
    title: "Step by Step Toward Your Milestones",
    message:
      "May you have the patience to master new skills, ace every certification you aim for, and outgrow yesterday's doubts.",
  },
  {
    seal: "禄",
    sealReading: "Prosperity",
    title: "Meaningful Work & Rewarding Growth",
    message:
      "Here's to doing work you genuinely enjoy, collaborating with kind teammates, smooth deployments, and abundant prosperity.",
  },
  {
    seal: "春",
    sealReading: "Renewal",
    title: "Fresh Starts in Full Bloom",
    message:
      "May the New Year bring inspiring encounters, memorable stories, and warm places you can always call home.",
  },
  {
    seal: "喜",
    sealReading: "Gladness",
    title: "Lighter Worries, Brighter Days",
    message:
      "Leave unfinished worries gently in the old year—no need to rush perfection, just getting 1% better each day is already worth celebrating.",
  },
];

const PETALS = [
  { left: "6%", delay: "0s", dur: "17s", drift: "38px", spin: "280deg", kind: "peach", size: 15 },
  { left: "16%", delay: "4.5s", dur: "20s", drift: "-32px", spin: "-240deg", kind: "mai", size: 13 },
  { left: "29%", delay: "9s", dur: "18s", drift: "46px", spin: "320deg", kind: "peach", size: 12 },
  { left: "44%", delay: "2.2s", dur: "22s", drift: "-28px", spin: "260deg", kind: "mai", size: 14 },
  { left: "58%", delay: "7.5s", dur: "19s", drift: "36px", spin: "-300deg", kind: "peach", size: 14 },
  { left: "73%", delay: "1.4s", dur: "21s", drift: "-40px", spin: "290deg", kind: "mai", size: 13 },
  { left: "86%", delay: "6s", dur: "17.5s", drift: "30px", spin: "-260deg", kind: "peach", size: 15 },
  { left: "94%", delay: "11s", dur: "20.5s", drift: "-34px", spin: "340deg", kind: "mai", size: 12 },
] as const;

export function TetBlossomBadge({ variant = "mai" }: { variant?: "mai" | "peach" }) {
  const petalFill = variant === "peach" ? "#F472B6" : "#F59E0B";
  const petalStroke = variant === "peach" ? "#BE185D" : "#B45309";

  return (
    <span
      aria-hidden="true"
      title="Chúc mừng năm mới"
      className="inline-flex items-center ml-1.5 tet-sway select-none"
    >
      <svg width="19" height="19" viewBox="-16 -16 32 32" className="overflow-visible">
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-7.4"
            rx="4.3"
            ry="6.4"
            transform={`rotate(${deg})`}
            fill={petalFill}
            fillOpacity="0.88"
            stroke={petalStroke}
            strokeWidth="1.1"
          />
        ))}
        <circle cx="0" cy="0" r="2.6" fill="#FEF08A" stroke={petalStroke} strokeWidth="1" />
      </svg>
    </span>
  );
}

export function TetSpringBranchSeal() {
  return (
    <div className="inline-flex items-center gap-2.5 select-none" aria-hidden="true">
      {/* Hand-drawn blooming spring branch */}
      <svg
        width="54"
        height="34"
        viewBox="0 0 64 40"
        className="overflow-visible"
      >
        <path
          d="M 3 33 Q 22 25 41 18 Q 51 14 60 8"
          fill="none"
          stroke="#78350F"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M 24 25 Q 29 15 35 10"
          fill="none"
          stroke="#78350F"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        {/* Peach blossom 1 */}
        <g transform="translate(36, 9) scale(0.58)">
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-7"
              rx="4.5"
              ry="6.4"
              transform={`rotate(${deg})`}
              fill="#F472B6"
              stroke="#BE185D"
              strokeWidth="1.2"
            />
          ))}
          <circle cx="0" cy="0" r="2.5" fill="#FEF08A" />
        </g>
        {/* Golden apricot blossom 2 */}
        <g transform="translate(55, 11) scale(0.52)">
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-7"
              rx="4.5"
              ry="6.4"
              transform={`rotate(${deg})`}
              fill="#FBBF24"
              stroke="#B45309"
              strokeWidth="1.2"
            />
          ))}
          <circle cx="0" cy="0" r="2.5" fill="#FFFBEB" />
        </g>
        {/* Small pink bud */}
        <circle cx="17" cy="24" r="3.2" fill="#FB7185" stroke="#9F1239" strokeWidth="1" />
      </svg>

      {/* Traditional carved vermilion cinnabar seal: 春 (Xuân) */}
      <span
        lang="zh"
        title="Ấn triện Xuân (春)"
        className="inline-flex items-center justify-center w-[28px] h-[28px] rounded-[5px] text-[16px] font-bold leading-none -rotate-3"
        style={{
          background: "#C81E32",
          color: "#FFFDF7",
          border: "1.5px solid #991B1B",
          boxShadow: "inset 0 0 0 1.5px rgba(255,253,247,0.32), 0 2px 6px rgba(200,30,50,0.28)",
        }}
      >
        春
      </span>
    </div>
  );
}

export function TetAmbientLayer({
  activeZone,
}: {
  activeZone: "off" | "me" | "main";
}) {
  const [openEnvelope, setOpenEnvelope] = useState(false);
  const [dismissedBtn, setDismissedBtn] = useState(false);
  const [wishIdx, setWishIdx] = useState(0);

  useEffect(() => {
    if (typeof document === "undefined") return;
    if (activeZone === "off") {
      document.documentElement.removeAttribute("data-tet");
    } else {
      document.documentElement.setAttribute("data-tet", activeZone);
    }
    return () => {
      document.documentElement.removeAttribute("data-tet");
    };
  }, [activeZone]);

  useEffect(() => {
    if (!openEnvelope) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenEnvelope(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openEnvelope]);

  if (activeZone === "off") {
    return null;
  }

  const isEnglish = activeZone === "main";
  const wishPool = isEnglish ? TET_WISHES_EN : TET_WISHES;

  const pickRandomWish = (excludeCurrent = false) => {
    if (wishPool.length <= 1) return 0;
    let next = Math.floor(Math.random() * wishPool.length);
    if (excludeCurrent && next === wishIdx) {
      next = (next + 1) % wishPool.length;
    }
    return next;
  };

  const handleOpenEnvelope = () => {
    setWishIdx(pickRandomWish(false));
    setOpenEnvelope(true);
  };

  const currentWish = wishPool[wishIdx % wishPool.length];

  return (
    <>
      {/* Whisper-light drifting peach & apricot petals */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-30">
        {PETALS.map((p, idx) => (
          <span
            key={idx}
            className="tet-petal"
            style={{
              left: p.left,
              ["--delay" as string]: p.delay,
              ["--dur" as string]: p.dur,
              ["--drift" as string]: p.drift,
              ["--spin" as string]: p.spin,
            }}
          >
            <svg width={p.size} height={p.size} viewBox="-10 -10 20 20">
              <path
                d="M 0 -8 C 5 -6 7 1 0 8 C -7 1 -5 -6 0 -8 Z"
                fill={p.kind === "peach" ? "#F472B6" : "#FBBF24"}
              />
            </svg>
          </span>
        ))}
      </div>

      {/* Floating Handcrafted Red Envelope (Bao Lì Xì) button */}
      {!dismissedBtn && (
        <div className="fixed bottom-5 right-5 z-40 flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleOpenEnvelope}
            className="group inline-flex items-center gap-2.5 pl-3 pr-4 py-2.5 rounded-full cursor-pointer transition-transform duration-200 hover:-translate-y-1 shadow-lg"
            style={{
              background: "linear-gradient(135deg, #D91E36 0%, #A91527 100%)",
              color: "#FFFDF7",
              border: "1.5px solid #FBBF24",
              boxShadow: "0 10px 24px -8px rgba(185, 28, 46, 0.55)",
            }}
          >
            {/* Mini SVG Red Envelope icon */}
            <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#B91C2E] border border-[#FDE68A]/70 shrink-0">
              <svg width="15" height="17" viewBox="0 0 18 22" fill="none">
                <rect x="1" y="1" width="16" height="20" rx="2.5" fill="#DC2626" stroke="#FDE68A" strokeWidth="1.4" />
                <path d="M 1 6.5 Q 9 11.5 17 6.5" stroke="#FDE68A" strokeWidth="1.3" fill="none" />
                <circle cx="9" cy="9" r="2.3" fill="#FBBF24" />
              </svg>
            </span>
            <span className="font-hand text-[19px] leading-none tracking-wide text-[#FFFBEB]">
              {isEnglish ? "New Year Fortune" : "Rút lộc đầu năm"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setDismissedBtn(true)}
            aria-label={isEnglish ? "Hide red envelope" : "Ẩn bao lì xì"}
            title={isEnglish ? "Hide red envelope" : "Ẩn bao lì xì"}
            className="w-6 h-6 rounded-full flex items-center justify-center text-xs cursor-pointer opacity-70 hover:opacity-100"
            style={{
              background: "var(--surf)",
              color: "var(--mut)",
              border: "1px solid var(--line)",
            }}
          >
            ×
          </button>
        </div>
      )}

      {/* Thiệp Chúc Xuân Modal */}
      {typeof document !== "undefined" &&
        openEnvelope &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setOpenEnvelope(false)}
            className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-[430px] w-full rounded-[18px] overflow-hidden shadow-2xl animate-fade-in"
              style={{
                background: "#FFFDF7",
                color: "#241614",
                border: "2px solid #E6C79C",
              }}
            >
              {/* Vermilion Red & Gold Envelope Flap Header */}
              <div
                className="relative pt-6 pb-8 px-6 text-center"
                style={{
                  background: "linear-gradient(135deg, #C81E32 0%, #991B1B 100%)",
                  color: "#FFFBEB",
                }}
              >
                <span className="font-mono-code text-[11px] uppercase tracking-[0.14em] text-[#FDE68A]/90">
                  {isEnglish
                    ? "New Year Blessing · nhuthang."
                    : "Lộc Xuân Đầu Năm · nhuthang.me"}
                </span>
                <h3 className="m-0 mt-1.5 font-display font-bold text-[22px] text-[#FFFDF7]">
                  {currentWish.title}
                </h3>

                {/* Carved Gold/Red Seal Medallion straddling the flap */}
                <div
                  className="absolute left-1/2 -bottom-6 -translate-x-1/2 w-12 h-12 rounded-[10px] rotate-3 flex items-center justify-center shadow-md"
                  style={{
                    background: "#FBBF24",
                    color: "#7F1D1D",
                    border: "2px solid #FFFDF7",
                  }}
                >
                  <span lang="zh" className="text-[24px] font-bold leading-none">
                    {currentWish.seal}
                  </span>
                </div>
              </div>

              {/* Card Body on Warm Do Paper */}
              <div className="pt-10 pb-6 px-7 flex flex-col items-center text-center gap-4">
                <span
                  className="font-mono-code text-[11px] px-2.5 py-0.5 rounded-full font-semibold"
                  style={{ background: "#FCEAE6", color: "#B91C2E" }}
                >
                  {isEnglish
                    ? `Seal: ${currentWish.sealReading}`
                    : `Ấn triện: ${currentWish.sealReading}`}
                </span>

                <p className="m-0 text-[16px] leading-[1.78] text-[#3B2822]">
                  “{currentWish.message}”
                </p>

                <span className="font-hand text-[22px] text-[#C81E32] -rotate-2 select-none">
                  {isEnglish
                    ? "— Happy New Year, Nhu Thang ✿"
                    : "— Chúc mừng năm mới, Thắng ✿"}
                </span>

                <div className="w-full pt-2 flex items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setWishIdx(pickRandomWish(true))}
                    className="px-4 py-2 rounded-[10px] text-[14px] font-semibold cursor-pointer transition-opacity hover:opacity-90"
                    style={{
                      background: "#C81E32",
                      color: "#FFFDF7",
                    }}
                  >
                    {isEnglish ? "Draw another ↻" : "Rút quẻ khác ↻"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpenEnvelope(false)}
                    className="px-4 py-2 rounded-[10px] text-[14px] font-semibold cursor-pointer"
                    style={{
                      background: "#F5EFE4",
                      color: "#3B2822",
                    }}
                  >
                    {isEnglish ? "Keep blessing" : "Cất lộc"}
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
