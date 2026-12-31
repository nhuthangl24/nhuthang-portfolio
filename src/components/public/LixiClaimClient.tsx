"use client";

import React, { useEffect, useState } from "react";
import type {
  PublicLixiCampaign,
  PublicLixiClaim,
} from "@/types/portfolio";
import type { OwnerLixiClaim } from "@/lib/lixi-server";
import { formatVnd, VIETQR_BANKS } from "@/lib/vietqr-banks";
import { formatDateTime } from "@/lib/utils/format";

const DEVICE_TOKEN_KEY = "nt_lixi_device_v1";

interface EnvelopeVariant {
  id: string;
  kanji: string;
  label: string;
  sub: string;
  bgFrom: string;
  bgTo: string;
  accent: string;
}

const ENVELOPE_DECK: readonly EnvelopeVariant[] = [
  {
    id: "phuc",
    kanji: "福",
    label: "Đại Phúc",
    sub: "Vạn sự an lành",
    bgFrom: "#D9232E",
    bgTo: "#AE141E",
    accent: "#F6D58E",
  },
  {
    id: "loc",
    kanji: "禄",
    label: "Tài Lộc",
    sub: "Thuận buồm xuôi gió",
    bgFrom: "#C81E2B",
    bgTo: "#9B111C",
    accent: "#F5CE7E",
  },
  {
    id: "xuan",
    kanji: "春",
    label: "Khai Xuân",
    sub: "Khởi đầu rực rỡ",
    bgFrom: "#E02D35",
    bgTo: "#B61822",
    accent: "#FDE29F",
  },
  {
    id: "an",
    kanji: "安",
    label: "Bình An",
    sub: "Tâm an vạn sự an",
    bgFrom: "#CE2229",
    bgTo: "#9F131B",
    accent: "#F6D58E",
  },
  {
    id: "hy",
    kanji: "喜",
    label: "Song Hỷ",
    sub: "Niềm vui gõ cửa",
    bgFrom: "#D62839",
    bgTo: "#A71625",
    accent: "#F9DC97",
  },
];

const BURST_PARTICLES = [
  { tx: "-120px", ty: "-150px", rot: "-45deg", color: "#E11D48", delay: "0s" },
  { tx: "125px", ty: "-140px", rot: "60deg", color: "#F59E0B", delay: "0.03s" },
  { tx: "-155px", ty: "-65px", rot: "-110deg", color: "#FBBF24", delay: "0.05s" },
  { tx: "160px", ty: "-75px", rot: "95deg", color: "#FB7185", delay: "0.02s" },
  { tx: "-80px", ty: "-185px", rot: "35deg", color: "#F59E0B", delay: "0.06s" },
  { tx: "75px", ty: "-190px", rot: "-70deg", color: "#E11D48", delay: "0.04s" },
  { tx: "-140px", ty: "25px", rot: "130deg", color: "#F472B6", delay: "0.07s" },
  { tx: "145px", ty: "20px", rot: "-125deg", color: "#FBBF24", delay: "0.05s" },
  { tx: "0px", ty: "-205px", rot: "15deg", color: "#D97706", delay: "0.01s" },
  { tx: "-55px", ty: "-125px", rot: "-85deg", color: "#FB7185", delay: "0.08s" },
  { tx: "60px", ty: "-130px", rot: "80deg", color: "#FDE047", delay: "0.04s" },
  { tx: "-105px", ty: "-20px", rot: "50deg", color: "#E11D48", delay: "0.09s" },
];

function getOrCreateDeviceToken(): string {
  if (typeof window === "undefined") return "";
  try {
    const existing = window.localStorage.getItem(DEVICE_TOKEN_KEY);
    if (existing && existing.length >= 16) return existing;
    const bytes = new Uint8Array(16);
    window.crypto.getRandomValues(bytes);
    const token = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    window.localStorage.setItem(DEVICE_TOKEN_KEY, token);
    return token;
  } catch {
    return "";
  }
}

function getClaimStorageKey(code: string): string {
  return `nt_lixi_claim_${code}`;
}

function formatCountdown(diffMs: number): string {
  const totalSec = Math.max(0, Math.floor(diffMs / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  if (hrs > 24) {
    const days = Math.floor(hrs / 24);
    return `${days} ngày ${pad(hrs % 24)}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
}

function maskAccount(acc?: string): string {
  if (!acc) return "";
  const clean = acc.trim();
  if (clean.length <= 4) return clean;
  return `•••• ${clean.slice(-4)}`;
}

/** Delicate SVG blossom sprig for editorial warm paper aesthetic */
function SpringBlossomSprig() {
  return (
    <svg
      width="74"
      height="34"
      viewBox="0 0 84 38"
      fill="none"
      aria-hidden="true"
      className="overflow-visible select-none"
    >
      <path
        d="M4 30C24 24 46 18 76 7"
        stroke="#6D4C3D"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M32 21C38 14 43 10 50 7"
        stroke="#6D4C3D"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* Peach blossom */}
      <g transform="translate(51, 8) scale(0.56)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-7"
            rx="4.4"
            ry="6.4"
            transform={`rotate(${deg})`}
            fill="#F472B6"
            stroke="#BE185D"
            strokeWidth="1.1"
          />
        ))}
        <circle cx="0" cy="0" r="2.5" fill="#FEF08A" />
      </g>
      {/* Mai blossom */}
      <g transform="translate(74, 8) scale(0.54)">
        {[0, 72, 144, 216, 288].map((deg) => (
          <ellipse
            key={deg}
            cx="0"
            cy="-7"
            rx="4.4"
            ry="6.4"
            transform={`rotate(${deg})`}
            fill="#FBBF24"
            stroke="#B45309"
            strokeWidth="1.1"
          />
        ))}
        <circle cx="0" cy="0" r="2.4" fill="#FFFBEB" />
      </g>
      <circle cx="21" cy="24" r="3" fill="#FB7185" />
    </svg>
  );
}

/** Physical-looking front face of a single Red Envelope card */
function RedEnvelopeArtwork({
  variant,
  compact = false,
  flapOpen = false,
  shaking = false,
}: {
  variant: EnvelopeVariant;
  compact?: boolean;
  flapOpen?: boolean;
  shaking?: boolean;
}) {
  return (
    <div
      className={`relative w-full h-full rounded-[18px] select-none transition-transform ${
        shaking ? "lixi-shake" : ""
      }`}
      style={{
        background: `linear-gradient(160deg, ${variant.bgFrom} 0%, ${variant.bgTo} 100%)`,
        boxShadow: compact
          ? "0 18px 34px -10px rgba(136, 19, 30, 0.38), 0 4px 10px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.28)"
          : "0 28px 56px -14px rgba(136, 19, 30, 0.42), 0 8px 20px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.3)",
      }}
    >
      {/* Subtle traditional wave & cloud watermark at bottom of envelope */}
      <svg
        viewBox="0 0 200 90"
        fill="none"
        aria-hidden="true"
        className="absolute bottom-0 inset-x-0 w-full h-auto rounded-b-[18px] overflow-hidden opacity-25 pointer-events-none"
      >
        <circle cx="35" cy="92" r="38" stroke={variant.accent} strokeWidth="1.2" />
        <circle cx="35" cy="92" r="26" stroke={variant.accent} strokeWidth="1.2" />
        <circle cx="100" cy="96" r="44" stroke={variant.accent} strokeWidth="1.2" />
        <circle cx="100" cy="96" r="30" stroke={variant.accent} strokeWidth="1.2" />
        <circle cx="165" cy="92" r="38" stroke={variant.accent} strokeWidth="1.2" />
        <circle cx="165" cy="92" r="26" stroke={variant.accent} strokeWidth="1.2" />
      </svg>

      {/* Gold Foil Hairline Inner Frame */}
      <div
        className="absolute inset-[9px] rounded-[12px] pointer-events-none"
        style={{
          border: `1px solid ${variant.accent}`,
          opacity: 0.48,
        }}
      />

      {/* Top 3D Envelope Flap */}
      <div
        className="absolute inset-x-0 top-0 h-[42%] origin-top transition-transform duration-700 pointer-events-none"
        style={{
          transformStyle: "preserve-3d",
          transform: flapOpen ? "rotateX(175deg)" : "rotateX(0deg)",
          zIndex: flapOpen ? 5 : 20,
        }}
      >
        <svg
          viewBox="0 0 240 115"
          preserveAspectRatio="none"
          className="w-full h-full drop-shadow-[0_6px_10px_rgba(68,6,12,0.28)]"
        >
          <path
            d="M 0 16 Q 0 0 16 0 L 224 0 Q 240 0 240 16 L 240 38 Q 120 118 0 38 Z"
            fill={variant.bgTo}
          />
          <path
            d="M 6 38 Q 120 110 234 38"
            fill="none"
            stroke={variant.accent}
            strokeOpacity="0.65"
            strokeWidth="1.6"
          />
        </svg>
      </div>

      {/* Center Gold Foil Medallion */}
      <div
        className={`absolute left-1/2 -translate-x-1/2 flex flex-col items-center transition-all duration-500 ${
          compact ? "top-[29%] sm:top-[31%]" : "top-[30%]"
        } ${flapOpen ? "opacity-0 scale-75" : "opacity-100 scale-100"}`}
        style={{ zIndex: 25 }}
      >
        <div
          className={`rounded-full flex items-center justify-center ${
            compact
              ? "w-[42px] h-[42px] sm:w-[50px] sm:h-[50px]"
              : "w-[62px] h-[62px] sm:w-[66px] sm:h-[66px]"
          }`}
          style={{
            background:
              "radial-gradient(circle at 30% 28%, #FFF4C8 0%, #F0C36A 56%, #C58E31 100%)",
            color: "#7A0D16",
            border: "2px solid #FFF9E2",
            boxShadow:
              "0 8px 18px rgba(68, 6, 12, 0.35), inset 0 0 0 2.5px rgba(122, 13, 22, 0.14)",
          }}
        >
          <span
            lang="zh"
            className={`font-bold leading-none ${
              compact ? "text-[19px] sm:text-[23px]" : "text-[28px] sm:text-[31px]"
            }`}
          >
            {variant.kanji}
          </span>
        </div>
      </div>

      {/* Bottom Gold Foil Calligraphy Label */}
      <div
        className={`absolute inset-x-2 text-center flex flex-col items-center pointer-events-none ${
          compact ? "bottom-3.5 sm:bottom-5" : "bottom-6"
        }`}
      >
        <span
          className={`font-display font-bold tracking-wide ${
            compact ? "text-[13px] sm:text-[15px]" : "text-[18px]"
          }`}
          style={{ color: "#FFF6DF" }}
        >
          {variant.label}
        </span>
        {!compact && (
          <span
            className="mt-0.5 tracking-wider uppercase font-mono-code text-[10.5px]"
            style={{ color: variant.accent, opacity: 0.9 }}
          >
            {variant.sub}
          </span>
        )}
      </div>
    </div>
  );
}

export function LixiClaimClient({
  initialCampaign,
  initialLeaderboard,
  initialMyClaim,
}: {
  initialCampaign: PublicLixiCampaign;
  initialLeaderboard: PublicLixiClaim[];
  initialMyClaim: OwnerLixiClaim | null;
}) {
  const [campaign, setCampaign] = useState<PublicLixiCampaign>(initialCampaign);
  const [leaderboard, setLeaderboard] =
    useState<PublicLixiClaim[]>(initialLeaderboard);
  const [myClaim, setMyClaim] = useState<OwnerLixiClaim | null>(initialMyClaim);
  const [claimSecret, setClaimSecret] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    try {
      const raw = window.localStorage.getItem(
        getClaimStorageKey(initialCampaign.code)
      );
      if (!raw) return "";
      const parsed = JSON.parse(raw) as { claimSecret?: string };
      return parsed.claimSecret || "";
    } catch {
      return "";
    }
  });

  // Envelope selection & 3D unsealing choreography
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [recipientName, setRecipientName] = useState("");
  const [pin, setPin] = useState("");
  const [unsealStage, setUnsealStage] = useState<
    "idle" | "shaking" | "opening"
  >("idle");
  const [justBurst, setJustBurst] = useState(false);
  const [drawError, setDrawError] = useState("");

  // Modal sheet for Bank & Wish submission
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetMode, setSheetMode] = useState<"bank" | "wish">("bank");
  const [bankCode, setBankCode] = useState(initialMyClaim?.bankCode || "VCB");
  const [bankAccount, setBankAccount] = useState(
    initialMyClaim?.bankAccount || ""
  );
  const [accountHolder, setAccountHolder] = useState(
    initialMyClaim?.accountHolder || ""
  );
  const [wishMessage, setWishMessage] = useState(
    initialMyClaim?.wishMessage || ""
  );
  const [savingBank, setSavingBank] = useState(false);
  const [bankFeedback, setBankFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  // Live clock for scheduled startsAt countdown
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!campaign.startsAt) return;
    const startMs = new Date(campaign.startsAt).getTime();
    if (!Number.isFinite(startMs) || Date.now() >= startMs) return;
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [campaign.startsAt]);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheetOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheetOpen]);

  // Restore claim in Zalo/Messenger WebViews if cookie was stripped
  useEffect(() => {
    if (typeof window === "undefined" || myClaim) return;
    try {
      const raw = window.localStorage.getItem(getClaimStorageKey(campaign.code));
      if (!raw) return;
      const saved = JSON.parse(raw) as { claimId?: string; claimSecret?: string };
      if (saved.claimId && saved.claimSecret) {
        fetch(
          `/api/public/lixi/${encodeURIComponent(
            campaign.code
          )}/claim?claimId=${encodeURIComponent(
            saved.claimId
          )}&claimSecret=${encodeURIComponent(saved.claimSecret)}`
        )
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            if (data?.myClaim) {
              setClaimSecret(saved.claimSecret || "");
              setMyClaim(data.myClaim);
              setBankCode(data.myClaim.bankCode || "VCB");
              setBankAccount(data.myClaim.bankAccount || "");
              setAccountHolder(data.myClaim.accountHolder || "");
              setWishMessage(data.myClaim.wishMessage || "");
            }
            if (data?.campaign) setCampaign(data.campaign);
            if (data?.leaderboard) setLeaderboard(data.leaderboard);
          })
          .catch(() => {});
      }
    } catch {}
  }, [campaign.code, myClaim]);

  const startsAtMs = campaign.startsAt
    ? new Date(campaign.startsAt).getTime()
    : null;
  const isWaitingForStart =
    startsAtMs !== null && Number.isFinite(startsAtMs) && nowMs < startsAtMs;

  const expiresAtMs = campaign.expiresAt
    ? new Date(campaign.expiresAt).getTime()
    : null;
  const isExpired =
    expiresAtMs !== null && Number.isFinite(expiresAtMs) && nowMs > expiresAtMs;

  // Number of tactile envelopes fanned on the desk (1 to 5 based on remainingCount)
  const visibleDeckCount = Math.max(
    1,
    Math.min(5, campaign.remainingCount || 5)
  );
  const visibleDeck = ENVELOPE_DECK.slice(0, visibleDeckCount);

  const handleOpenEnvelope = async (e: React.FormEvent) => {
    e.preventDefault();
    if (unsealStage !== "idle") return;
    setDrawError("");

    if (!recipientName.trim()) {
      setDrawError("Nhập tên của cậu trước khi mở phong bao nha!");
      return;
    }
    if (campaign.requiresPin && !pin.trim()) {
      setDrawError("Nhập mã mở phong bao Như Thắng gửi nha!");
      return;
    }

    setUnsealStage("shaking");
    try {
      const deviceToken = getOrCreateDeviceToken();
      const [res] = await Promise.all([
        fetch(`/api/public/lixi/${encodeURIComponent(campaign.code)}/claim`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            recipientName: recipientName.trim(),
            pin: pin.trim(),
            deviceToken,
          }),
        }),
        // Minimum tactile shake duration so opening feels physical & ceremonial
        new Promise((r) => setTimeout(r, 420)),
      ]);

      const data = await res.json();
      if (!res.ok) {
        setUnsealStage("idle");
        setDrawError(data.error || "Không thể mở phong bao lúc này.");
        return;
      }

      // Flip 3D envelope flap open before revealing keepsake ticket
      setUnsealStage("opening");
      await new Promise((r) => setTimeout(r, 560));

      const claimed: OwnerLixiClaim = data.claim;
      setMyClaim(claimed);
      if (data.claimSecret) {
        setClaimSecret(data.claimSecret);
        try {
          window.localStorage.setItem(
            getClaimStorageKey(campaign.code),
            JSON.stringify({
              claimId: claimed.id,
              claimSecret: data.claimSecret,
            })
          );
        } catch {}
      }

      setBankCode(claimed.bankCode || "VCB");
      setBankAccount(claimed.bankAccount || "");
      setAccountHolder(claimed.accountHolder || "");
      setWishMessage(claimed.wishMessage || "");

      if (data.campaign) setCampaign(data.campaign);
      if (data.leaderboard) setLeaderboard(data.leaderboard);
      setUnsealStage("idle");

      if (!data.alreadyClaimed) {
        setJustBurst(true);
      }
    } catch {
      setUnsealStage("idle");
      setDrawError("Kết nối hơi chập chờn, cậu bấm mở lại thử nha!");
    }
  };

  const handleSaveBankAndWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!myClaim) return;
    setBankFeedback(null);

    if (
      sheetMode === "bank" &&
      myClaim.amount > 0 &&
      !myClaim.paid &&
      !bankAccount.trim()
    ) {
      setBankFeedback({
        type: "err",
        text: "Vui lòng nhập số tài khoản hoặc SĐT ví MoMo.",
      });
      return;
    }

    setSavingBank(true);
    try {
      const res = await fetch(
        `/api/public/lixi/${encodeURIComponent(campaign.code)}/claim`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            claimId: myClaim.id,
            claimSecret,
            bankCode: myClaim.bankAccount || sheetMode === "bank" ? bankCode : "",
            bankAccount: bankAccount.trim(),
            accountHolder: accountHolder.trim(),
            wishMessage: wishMessage.trim(),
          }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        setBankFeedback({
          type: "err",
          text: data.error || "Không thể lưu thông tin.",
        });
        return;
      }

      setMyClaim(data.claim);
      if (data.leaderboard) setLeaderboard(data.leaderboard);
      setSheetOpen(false);
    } catch {
      setBankFeedback({
        type: "err",
        text: "Lỗi kết nối, cậu bấm lưu lại giúp nha.",
      });
    } finally {
      setSavingBank(false);
    }
  };

  const openSheet = (mode: "bank" | "wish") => {
    setBankFeedback(null);
    setSheetMode(mode);
    setSheetOpen(true);
  };

  const selectedBankInfo = VIETQR_BANKS.find((b) => b.code === bankCode);
  const activeEnvelope =
    selectedIdx !== null
      ? visibleDeck[selectedIdx] || ENVELOPE_DECK[0]
      : ENVELOPE_DECK[0];

  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden flex flex-col items-center px-4 py-8 sm:py-12"
      style={{
        background:
          "radial-gradient(circle at 50% 0%, #FFFDF8 0%, #FAF4E8 52%, #F3EAD8 100%)",
        color: "#1F1714",
      }}
    >
      {/* Inline Keyframes for Tactile Shake, Ticket Slide-Up & Blossom Burst */}
      <style>{`
        @keyframes lixiShake {
          0%, 100% { transform: rotate(0deg) scale(1.02); }
          20% { transform: rotate(-3.5deg) scale(1.03); }
          40% { transform: rotate(3.5deg) scale(1.03); }
          60% { transform: rotate(-2.5deg) scale(1.03); }
          80% { transform: rotate(2.5deg) scale(1.02); }
        }
        .lixi-shake {
          animation: lixiShake 0.38s ease-in-out infinite;
        }
        @keyframes lixiTicketRise {
          0% { opacity: 0; transform: translateY(36px) scale(0.96); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        .lixi-ticket-rise {
          animation: lixiTicketRise 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        @keyframes lixiBurstOut {
          0% { opacity: 1; transform: translate(0, 0) rotate(0deg) scale(0.4); }
          70% { opacity: 0.95; }
          100% { opacity: 0; transform: translate(var(--tx), var(--ty)) rotate(var(--rot)) scale(1.1); }
        }
        .lixi-burst-petal {
          animation: lixiBurstOut 1.15s cubic-bezier(0.16, 1, 0.3, 1) var(--delay, 0s) forwards;
        }
      `}</style>

      {/* Subtle Handmade Paper Dot Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-[0.35]"
        style={{
          backgroundImage:
            "radial-gradient(#D8C7AE 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Soft Warm Sunlight Halo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-[520px] h-[300px] rounded-full blur-[95px] opacity-50"
        style={{
          background:
            "linear-gradient(135deg, #FDE68A 0%, #FECDD3 55%, #FED7AA 100%)",
        }}
      />

      <div className="relative z-10 w-full max-w-[660px] flex flex-col items-center gap-8">
        {/* ==================== EDITORIAL SPRING HEADER ==================== */}
        <header className="text-center flex flex-col items-center gap-2.5 max-w-[500px]">
          <div className="inline-flex items-center gap-2.5">
            <SpringBlossomSprig />
            <span
              className="font-mono-code text-[11px] font-semibold uppercase tracking-[0.14em] px-3 py-1 rounded-full"
              style={{
                background: "#FCEAE6",
                color: "#C81E2B",
                border: "1px solid #F5C6CB",
              }}
            >
              Còn {campaign.remainingCount}/{campaign.totalSlots} phong bao
            </span>
          </div>

          <h1 className="m-0 font-display font-bold text-[28px] sm:text-[34px] leading-[1.2] tracking-[-0.02em] text-[#1D1512]">
            {campaign.title}
          </h1>

          <p className="m-0 text-[15px] sm:text-[16px] leading-[1.7] text-[#5C4A42]">
            “{campaign.hostMessage}”
          </p>

          <span className="font-hand text-[22px] text-[#C81E2B] -rotate-1 select-none">
            — Thân gửi từ Như Thắng
          </span>
        </header>

        {/* ==================== MAIN STAGE ==================== */}
        {myClaim ? (
          /* ---------- STAGE 3: PERFORATED KEEPSAKE TICKET + ENVELOPE POCKET ---------- */
          <div className="relative w-full max-w-[430px] flex flex-col items-center lixi-ticket-rise">
            {/* Confetti Blossom Burst on Fresh Open */}
            {justBurst && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-28 left-1/2 -translate-x-1/2 z-30"
              >
                {BURST_PARTICLES.map((p, idx) => (
                  <span
                    key={idx}
                    className="lixi-burst-petal absolute block w-3 h-3 rounded-sm"
                    style={{
                      background: p.color,
                      ["--tx" as string]: p.tx,
                      ["--ty" as string]: p.ty,
                      ["--rot" as string]: p.rot,
                      ["--delay" as string]: p.delay,
                    }}
                  />
                ))}
              </div>
            )}

            {/* White Handmade Keepsake Ticket Card */}
            <div
              className="relative w-full rounded-[22px] bg-[#FFFFFF] overflow-hidden"
              style={{
                border: "1px solid #E6D8C3",
                boxShadow:
                  "0 24px 50px -16px rgba(92, 52, 32, 0.16), 0 4px 12px rgba(0, 0, 0, 0.04)",
              }}
            >
              {/* Top Thin Vermilion & Gold Accent Ribbon */}
              <div
                className="h-2 w-full"
                style={{
                  background:
                    "linear-gradient(90deg, #C81E2B 0%, #E5A93C 50%, #C81E2B 100%)",
                }}
              />

              {/* Upper Ticket Section: Seal + Amount + Fortune */}
              <div className="px-5 sm:px-7 pt-7 pb-6 flex flex-col items-center text-center">
                <div className="inline-flex flex-wrap justify-center items-center gap-2">
                  <span
                    lang="zh"
                    className="inline-flex items-center justify-center w-8 h-8 rounded-[7px] text-[17px] font-bold -rotate-3 shrink-0"
                    style={{
                      background: "#C81E2B",
                      color: "#FFFDF8",
                      boxShadow: "inset 0 0 0 1.5px rgba(255,253,248,0.35)",
                    }}
                  >
                    {myClaim.seal}
                  </span>
                  <span className="font-mono-code text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A63A3A]">
                    Ấn triện {myClaim.sealReading} · Lộc của {myClaim.recipientName}
                  </span>
                </div>

                {myClaim.tierLabel ? (
                  <span
                    className="mt-3 inline-block px-3 py-0.5 rounded-full text-[12px] font-semibold"
                    style={{
                      background: "#FEF3C7",
                      color: "#92400E",
                    }}
                  >
                    {myClaim.tierLabel}
                  </span>
                ) : null}

                {/* Big Crisp Display Amount */}
                <div
                  className="mt-3 font-display font-bold text-[46px] sm:text-[52px] leading-none tracking-[-0.03em]"
                  style={{ color: "#C81E2B" }}
                >
                  {myClaim.amount > 0 ? formatVnd(myClaim.amount) : "Lộc Bình An"}
                </div>

                {/* Hand-drawn brush underline SVG */}
                <svg
                  width="136"
                  height="10"
                  viewBox="0 0 140 10"
                  fill="none"
                  aria-hidden="true"
                  className="mt-1.5 opacity-75"
                >
                  <path
                    d="M3 6.5C42 2.5 98 2.2 137 5.8"
                    stroke="#E5A93C"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                </svg>

                <p className="m-0 mt-4 text-[15px] leading-[1.75] text-[#4A3B34] max-w-[340px]">
                  “{myClaim.fortuneText}”
                </p>
              </div>

              {/* Ticket Perforation Divider with Left & Right Cutout Notches */}
              <div className="relative flex items-center">
                <span
                  aria-hidden="true"
                  className="w-5 h-5 rounded-full -ml-2.5 shrink-0"
                  style={{
                    background: "#F7F0E2",
                    borderRight: "1px solid #E6D8C3",
                  }}
                />
                <div
                  className="w-full border-t border-dashed"
                  style={{ borderColor: "#DFCBB0" }}
                />
                <span
                  aria-hidden="true"
                  className="w-5 h-5 rounded-full -mr-2.5 shrink-0"
                  style={{
                    background: "#F7F0E2",
                    borderLeft: "1px solid #E6D8C3",
                  }}
                />
              </div>

              {/* Lower Ticket Stub: Clean Payout Action */}
              <div className="px-7 pt-5 pb-6 bg-[#FCF9F3] flex flex-col gap-2.5">
                {myClaim.amount > 0 ? (
                  myClaim.paid ? (
                    <div
                      className="w-full rounded-[12px] px-4 py-3 text-[13.5px] flex items-center justify-between"
                      style={{
                        background: "#ECFDF3",
                        color: "#14532D",
                        border: "1px solid #A7F3D0",
                      }}
                    >
                      <span className="font-semibold">
                        ✓ Như Thắng đã chuyển lộc
                      </span>
                      <span className="font-mono-code text-[12px]">
                        {myClaim.bankName} {maskAccount(myClaim.bankAccount)}
                      </span>
                    </div>
                  ) : myClaim.bankAccount ? (
                    <div
                      className="w-full rounded-[12px] px-4 py-3 flex items-center justify-between gap-2"
                      style={{
                        background: "#FFFFFF",
                        border: "1px solid #E6D8C3",
                      }}
                    >
                      <div className="flex flex-col text-left">
                        <span className="font-mono-code text-[10.5px] uppercase tracking-wider text-[#8C6D53]">
                          Đang chờ chuyển khoản
                        </span>
                        <span className="text-[13.5px] font-semibold text-[#1F1714]">
                          {myClaim.bankName} ·{" "}
                          <span className="font-mono-code">
                            {myClaim.bankAccount}
                          </span>
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => openSheet("bank")}
                        className="px-3 py-1.5 rounded-[8px] text-[12px] font-semibold cursor-pointer"
                        style={{
                          background: "#FAF4E8",
                          color: "#C81E2B",
                          border: "1px solid #E6D8C3",
                        }}
                      >
                        Đổi STK
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openSheet("bank")}
                      className="w-full h-[46px] rounded-[12px] font-display font-bold text-[15px] cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
                      style={{
                        background: "#C81E2B",
                        color: "#FFFDF8",
                        boxShadow: "0 10px 20px -8px rgba(200, 30, 43, 0.5)",
                      }}
                    >
                      Điền tài khoản nhận lộc →
                    </button>
                  )
                ) : null}

                <button
                  type="button"
                  onClick={() => openSheet("wish")}
                  className="text-[13px] font-medium text-center cursor-pointer py-1 text-[#7A6558] hover:text-[#1F1714] transition-colors"
                >
                  {myClaim.wishMessage
                    ? `Lời chúc của cậu: “${myClaim.wishMessage}” (Sửa)`
                    : "Gửi một lời chúc đầu năm lại cho Thắng ✎"}
                </button>
              </div>
            </div>
          </div>
        ) : isWaitingForStart && startsAtMs ? (
          /* ---------- SCHEDULED COUNTDOWN CARD ---------- */
          <div
            className="w-full max-w-[400px] rounded-[20px] bg-white p-7 text-center flex flex-col gap-2 shadow-lg"
            style={{ border: "1px solid #E6D8C3" }}
          >
            <span className="font-mono-code text-[11px] uppercase tracking-widest text-[#C81E2B] font-semibold">
              Đếm ngược giờ khai xuân
            </span>
            <div className="font-mono-code font-bold text-[34px] tracking-wider text-[#1F1714]">
              {formatCountdown(startsAtMs - nowMs)}
            </div>
            <span className="text-[13px] text-[#6E5D53]">
              Mở phong bao lúc {formatDateTime(campaign.startsAt!)}
            </span>
          </div>
        ) : isExpired ||
          campaign.status === "paused" ||
          campaign.remainingCount <= 0 ||
          campaign.status === "closed" ? (
          /* ---------- CLOSED / PAUSED / SOLD OUT ---------- */
          <div
            className="w-full max-w-[400px] rounded-[20px] bg-white p-7 text-center flex flex-col gap-2 shadow-lg"
            style={{ border: "1px solid #E6D8C3" }}
          >
            <div className="font-display font-bold text-[19px] text-[#C81E2B]">
              {campaign.status === "paused"
                ? "Đợt lì xì đang tạm dừng"
                : isExpired
                  ? "Đợt lì xì đã khép lại"
                  : `Đã trao hết ${campaign.totalSlots} phong bao`}
            </div>
            <p className="m-0 text-[14px] leading-relaxed text-[#6E5D53]">
              {campaign.status === "paused"
                ? "Chờ Như Thắng mở lại rồi vào chọn phong bao hợp vía nha!"
                : "Chúc cậu một năm mới bình an, nhiều niềm vui và vạn sự hanh thông."}
            </p>
          </div>
        ) : selectedIdx === null ? (
          /* ---------- STAGE 1: FANNED DECK OF PHYSICAL RED ENVELOPES (RESPONSIVE MOBILE + DESKTOP!) ---------- */
          <div className="w-full flex flex-col items-center gap-4 sm:gap-5 pt-1 pb-2">
            {/* Mobile (< 640px): Staggered 3+2 (or 2+2) tactile layout so every envelope fits 100% unclipped */}
            <div className="sm:hidden w-full flex flex-col items-center gap-3.5 py-2">
              {(() => {
                const topRowCount =
                  visibleDeck.length <= 3
                    ? visibleDeck.length
                    : visibleDeck.length === 4
                      ? 2
                      : 3;
                const topRow = visibleDeck.slice(0, topRowCount);
                const bottomRow = visibleDeck.slice(topRowCount);

                const renderMobileRow = (
                  row: EnvelopeVariant[],
                  startIndex: number
                ) => (
                  <div className="flex items-center justify-center gap-2.5">
                    {row.map((env, i) => {
                      const realIdx = startIndex + i;
                      const mid = (row.length - 1) / 2;
                      const offset = i - mid;
                      const angle = offset * 4.5;
                      const archY = Math.abs(offset) * 4;
                      return (
                        <button
                          key={env.id}
                          type="button"
                          onClick={() => {
                            setDrawError("");
                            setSelectedIdx(realIdx);
                          }}
                          style={{
                            transform: `rotate(${angle}deg) translateY(${archY}px)`,
                          }}
                          className="relative w-[104px] h-[156px] shrink-0 cursor-pointer bg-transparent border-0 p-0 transition-transform duration-200 active:scale-95 focus:outline-none"
                          aria-label={`Chọn phong bao ${env.label}`}
                        >
                          <RedEnvelopeArtwork variant={env} compact />
                        </button>
                      );
                    })}
                  </div>
                );

                return (
                  <>
                    {renderMobileRow(topRow, 0)}
                    {bottomRow.length > 0 &&
                      renderMobileRow(bottomRow, topRowCount)}
                  </>
                );
              })()}
            </div>

            {/* Desktop (>= 640px): Full 5-card playing-hand arc */}
            <div className="hidden sm:flex relative w-full items-center justify-center min-h-[290px] py-4">
              <div className="flex items-center justify-center">
                {visibleDeck.map((env, idx) => {
                  const mid = (visibleDeck.length - 1) / 2;
                  const offset = idx - mid;
                  const angle = offset * 6.5;
                  const archY = Math.abs(offset) * Math.abs(offset) * 5;

                  return (
                    <button
                      key={env.id}
                      type="button"
                      onClick={() => {
                        setDrawError("");
                        setSelectedIdx(idx);
                      }}
                      style={{
                        transform: `rotate(${angle}deg) translateY(${archY}px)`,
                        marginLeft: idx === 0 ? 0 : "-16px",
                        zIndex: 10 + idx,
                      }}
                      className="group relative w-[152px] h-[230px] shrink-0 cursor-pointer bg-transparent border-0 p-0 transition-all duration-300 hover:!-translate-y-6 hover:!rotate-0 hover:!z-40 focus:outline-none"
                      aria-label={`Chọn phong bao ${env.label}`}
                    >
                      <RedEnvelopeArtwork variant={env} compact />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Handwritten Prompt Under the Deck */}
            <div className="inline-flex items-center justify-center gap-1.5 text-[#7A5B4B] px-2">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="-mt-1.5 shrink-0 text-[#C81E2B]"
              >
                <path
                  d="M7 18C5 13 6 7 12 4M12 4L8 4.5M12 4L11 8"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="font-hand text-[20px] sm:text-[22px] text-[#3F2E27] text-center">
                Chạm chọn 1 phong bao hợp vía nha!
              </span>
            </div>
          </div>
        ) : (
          /* ---------- STAGE 2: CHOSEN 3D ENVELOPE CENTER STAGE + MINIMAL UNSEAL TAG ---------- */
          <div className="w-full max-w-[380px] flex flex-col items-center gap-4 sm:gap-5 animate-fade-in">
            {/* Physical 3D Red Envelope */}
            <div
              className="relative w-[196px] h-[284px] sm:w-[224px] sm:h-[324px]"
              style={{ perspective: "900px" }}
            >
              {/* Rising Ivory Letter Slip Inside Envelope During 3D Flap Flip */}
              <div
                aria-hidden="true"
                className={`absolute inset-x-4 top-5 h-36 rounded-[12px] bg-[#FFFDF7] border border-[#E5C98B] flex items-center justify-center transition-all duration-500 ${
                  unsealStage === "opening"
                    ? "-translate-y-12 opacity-100"
                    : "translate-y-6 opacity-0"
                }`}
                style={{ zIndex: 15 }}
              >
                <span className="font-hand text-[20px] text-[#C81E2B]">
                  Lộc xuân đầu năm ✿
                </span>
              </div>

              <RedEnvelopeArtwork
                variant={activeEnvelope}
                shaking={unsealStage === "shaking"}
                flapOpen={unsealStage === "opening"}
              />
            </div>

            {/* Clean Separate Paper Desk Tag for Name + Unseal Button (NOT painted on the envelope!) */}
            <form
              onSubmit={handleOpenEnvelope}
              className="w-full rounded-[18px] bg-white p-5 flex flex-col gap-3 shadow-lg"
              style={{ border: "1px solid #E6D8C3" }}
            >
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-[#3A2D27]">
                  Phong bao <span className="text-[#C81E2B]">{activeEnvelope.label}</span>
                </span>
                <button
                  type="button"
                  disabled={unsealStage !== "idle"}
                  onClick={() => setSelectedIdx(null)}
                  className="text-[12.5px] font-medium text-[#7A6558] hover:text-[#C81E2B] cursor-pointer"
                >
                  ← Đổi bao khác
                </button>
              </div>

              <input
                type="text"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                placeholder="Nhập tên hoặc nickname của cậu..."
                maxLength={50}
                autoFocus
                required
                disabled={unsealStage !== "idle"}
                className="h-[44px] px-3.5 rounded-[11px] text-[16px] sm:text-[14.5px] bg-[#FAF6EE] text-[#1F1714] placeholder:text-[#9C897B] border border-[#E2D3BC] focus:border-[#C81E2B] outline-none transition-colors"
              />

              {campaign.requiresPin && (
                <input
                  type="text"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder={
                    campaign.pinHint
                      ? `Mã mở bao (${campaign.pinHint})`
                      : "Nhập mã mở phong bao..."
                  }
                  required
                  disabled={unsealStage !== "idle"}
                  className="h-[44px] px-3.5 rounded-[11px] text-[16px] sm:text-[14.5px] bg-[#FAF6EE] text-[#1F1714] placeholder:text-[#9C897B] border border-[#E2D3BC] focus:border-[#C81E2B] outline-none transition-colors"
                />
              )}

              {drawError && (
                <div className="rounded-[9px] px-3 py-2 text-[12.5px] font-semibold bg-[#FEE2E2] text-[#991B1B]">
                  {drawError}
                </div>
              )}

              <button
                type="submit"
                disabled={unsealStage !== "idle"}
                className="h-[46px] rounded-[11px] font-display font-bold text-[15px] cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-65"
                style={{
                  background: "#C81E2B",
                  color: "#FFFDF8",
                  boxShadow: "0 10px 20px -8px rgba(200, 30, 43, 0.5)",
                }}
              >
                {unsealStage === "shaking"
                  ? "Đang lắc quẻ mở niêm phong..."
                  : unsealStage === "opening"
                    ? "Đang rút thiệp lộc..."
                    : "Mở niêm phong nhận lộc"}
              </button>
            </form>
          </div>
        )}

        {/* ==================== SỔ LỘC ĐẦU XUÂN (CLEAN EDITORIAL LEADERBOARD) ==================== */}
        <section
          className="w-full max-w-[480px] rounded-[18px] bg-white/90 backdrop-blur-sm px-6 py-5 flex flex-col gap-3.5"
          style={{
            border: "1px solid #E6D8C3",
            boxShadow: "0 10px 30px -15px rgba(92, 52, 32, 0.1)",
          }}
        >
          <div className="flex items-center justify-between">
            <span className="font-mono-code text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9E2A2B]">
              Sổ lộc đầu xuân ({leaderboard.length}/{campaign.totalSlots})
            </span>
          </div>

          {leaderboard.length === 0 ? (
            <div className="py-4 text-center text-[14px] text-[#8A7668]">
              Chưa có ai mở hàng — cậu chọn 1 phong bao mở vía đầu năm đi!
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-[#EFE5D5]">
              {leaderboard.map((item) => (
                <div
                  key={item.id}
                  className="py-3 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      lang="zh"
                      className="w-8 h-8 rounded-[8px] shrink-0 flex items-center justify-center font-bold text-[15px] mt-0.5"
                      style={{
                        background: "#FCEAE6",
                        color: "#C81E2B",
                        border: "1px solid #F5C6CB",
                      }}
                    >
                      {item.seal}
                    </span>

                    <div className="flex flex-col gap-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-[14.5px] text-[#1F1714]">
                          {item.recipientName}
                        </span>
                        {item.isTopWinner && (
                          <span
                            className="inline-flex items-center gap-1 text-[10.5px] font-semibold px-2 py-0.5 rounded-full"
                            style={{
                              background: "#FEF3C7",
                              color: "#92400E",
                              border: "1px solid #FDE68A",
                            }}
                          >
                            <svg
                              width="10"
                              height="10"
                              viewBox="0 0 16 16"
                              fill="currentColor"
                            >
                              <path d="M1.5 12.5L0.5 4.5L5 8L8 2.5L11 8L15.5 4.5L14.5 12.5H1.5Z" />
                            </svg>
                            Vua Lì Xì
                          </span>
                        )}
                      </div>

                      {item.wishMessage ? (
                        <p className="m-0 text-[13px] leading-relaxed text-[#57463E]">
                          “{item.wishMessage}”
                        </p>
                      ) : null}

                      <span className="font-mono-code text-[10.5px] text-[#9A877A]">
                        {formatDateTime(item.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0 flex flex-col items-end gap-0.5">
                    {campaign.showLeaderboardAmounts &&
                    item.amount !== undefined ? (
                      <span className="font-mono-code font-bold text-[14.5px] text-[#C81E2B]">
                        {item.amount > 0 ? formatVnd(item.amount) : "Lộc Bình An"}
                      </span>
                    ) : (
                      <span className="font-mono-code text-[12px] font-semibold text-[#C81E2B]">
                        Đã nhận lộc
                      </span>
                    )}

                    {item.paid && (
                      <span className="text-[11px] font-semibold text-[#15803D]">
                        ✓ Đã chuyển
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* ==================== FOCUSED BANK & WISH MODAL SHEET ==================== */}
      {sheetOpen && myClaim && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSheetOpen(false)}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-4 bg-black/45 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] rounded-[20px] bg-white p-6 flex flex-col gap-4 shadow-2xl animate-fade-in"
            style={{
              color: "#1F1714",
              border: "1px solid #E6D8C3",
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-mono-code text-[10.5px] uppercase tracking-[0.14em] text-[#C81E2B] font-semibold">
                  {sheetMode === "bank"
                    ? `Nhận lộc ${formatVnd(myClaim.amount)}`
                    : "Lời chúc đầu xuân"}
                </span>
                <h3 className="m-0 mt-0.5 font-display font-bold text-[19px]">
                  {sheetMode === "bank"
                    ? "Tài khoản nhận chuyển khoản"
                    : "Nhắn gửi lời chúc tới Như Thắng"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label="Đóng"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[18px] cursor-pointer text-[#7A6558] hover:bg-[#F5EFE4]"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveBankAndWish} className="flex flex-col gap-3.5">
              {sheetMode === "bank" && myClaim.amount > 0 && !myClaim.paid && (
                <>
                  <p className="m-0 text-[12.5px] leading-relaxed text-[#6E5D53]">
                    Thông tin này chỉ mình Như Thắng thấy để quét mã VietQR chuyển khoản, tuyệt đối không hiện công khai.
                  </p>

                  <div className="flex flex-col gap-1">
                    <label className="text-[12.5px] font-semibold text-[#3A2D27]">
                      Ngân hàng / Ví điện tử
                    </label>
                    <select
                      value={bankCode}
                      onChange={(e) => setBankCode(e.target.value)}
                      className="h-[42px] px-3 rounded-[10px] text-[16px] sm:text-[14px] bg-[#FAF6EE] text-[#1F1714] border border-[#E2D3BC] outline-none"
                    >
                      {VIETQR_BANKS.map((b) => (
                        <option key={b.code} value={b.code}>
                          {b.shortName} — {b.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[12.5px] font-semibold text-[#3A2D27]">
                      {selectedBankInfo?.isWallet
                        ? "Số điện thoại ví MoMo"
                        : "Số tài khoản"}
                    </label>
                    <input
                      type="text"
                      value={bankAccount}
                      onChange={(e) => setBankAccount(e.target.value)}
                      placeholder={
                        selectedBankInfo?.isWallet
                          ? "VD: 0912345678"
                          : "Nhập chính xác số tài khoản"
                      }
                      required
                      className="h-[42px] px-3.5 rounded-[10px] text-[16px] sm:text-[14px] font-mono-code bg-[#FAF6EE] text-[#1F1714] border border-[#E2D3BC] outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[12.5px] font-semibold text-[#3A2D27]">
                      Chủ tài khoản (in hoa không dấu)
                    </label>
                    <input
                      type="text"
                      value={accountHolder}
                      onChange={(e) => setAccountHolder(e.target.value)}
                      placeholder="VD: NGUYEN VAN A"
                      className="h-[42px] px-3.5 rounded-[10px] text-[16px] sm:text-[14px] font-mono-code uppercase bg-[#FAF6EE] text-[#1F1714] border border-[#E2D3BC] outline-none"
                    />
                  </div>
                </>
              )}

              <div className="flex flex-col gap-1">
                <label className="text-[12.5px] font-semibold text-[#3A2D27]">
                  Lời chúc đầu năm gửi Thắng (tuỳ chọn)
                </label>
                <textarea
                  rows={2}
                  value={wishMessage}
                  onChange={(e) => setWishMessage(e.target.value)}
                  placeholder="Chúc Thắng năm mới..."
                  className="p-3 rounded-[10px] text-[16px] sm:text-[14px] bg-[#FAF6EE] text-[#1F1714] border border-[#E2D3BC] resize-y outline-none"
                />
              </div>

              {bankFeedback && (
                <div
                  className="text-[12.5px] font-semibold px-3 py-2 rounded-[8px]"
                  style={
                    bankFeedback.type === "ok"
                      ? { background: "#DCFCE7", color: "#166534" }
                      : { background: "#FEE2E2", color: "#991B1B" }
                  }
                >
                  {bankFeedback.text}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSheetOpen(false)}
                  className="h-[42px] px-4 rounded-[10px] text-[13.5px] font-semibold cursor-pointer bg-[#F5EFE4] text-[#4A3B34]"
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={savingBank}
                  className="h-[42px] px-5 rounded-[10px] text-[13.5px] font-semibold cursor-pointer bg-[#C81E2B] text-white disabled:opacity-60"
                >
                  {savingBank ? "Đang lưu..." : "Gửi thông tin"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
