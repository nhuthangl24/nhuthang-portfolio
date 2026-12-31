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

/** Traditional East-Asian filigree corner ornament SVG */
function CornerOrnament({
  position,
  color = "currentColor",
}: {
  position: "tl" | "tr" | "bl" | "br";
  color?: string;
}) {
  const rotate =
    position === "tl"
      ? "rotate(0)"
      : position === "tr"
        ? "rotate(90)"
        : position === "br"
          ? "rotate(180)"
          : "rotate(270)";

  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ transform: rotate }}
      className="pointer-events-none select-none"
    >
      <path
        d="M1.5 22.5V1.5H22.5M1.5 8.5H8.5V1.5M5 13.5H13.5V5"
        stroke={color}
        strokeWidth="1.2"
        strokeLinecap="square"
      />
    </svg>
  );
}

/** Ornamental horizontal divider with diamond motif */
function GoldDivider({ color = "#D6B168" }: { color?: string }) {
  return (
    <div
      aria-hidden="true"
      className="flex items-center justify-center gap-3 w-full opacity-75 select-none"
    >
      <span
        className="h-[1px] flex-1 max-w-[68px]"
        style={{
          background: `linear-gradient(90deg, transparent, ${color})`,
        }}
      />
      <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
        <path
          d="M6 0.8L11.2 6L6 11.2L0.8 6L6 0.8Z"
          stroke={color}
          strokeWidth="1.2"
        />
        <circle cx="6" cy="6" r="1.5" fill={color} />
      </svg>
      <span
        className="h-[1px] flex-1 max-w-[68px]"
        style={{
          background: `linear-gradient(270deg, transparent, ${color})`,
        }}
      />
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

  // Envelope draw form
  const [recipientName, setRecipientName] = useState("");
  const [pin, setPin] = useState("");
  const [drawing, setDrawing] = useState(false);
  const [justOpened, setJustOpened] = useState(false);
  const [drawError, setDrawError] = useState("");

  // Modal sheet for Bank & Wish submission (keeps the Gift Card clean & editorial!)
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

  // Close modal on Escape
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
    } catch {
      // ignore localStorage errors
    }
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

  const handleOpenEnvelope = async (e: React.FormEvent) => {
    e.preventDefault();
    setDrawError("");

    if (!recipientName.trim()) {
      setDrawError("Nhập tên hoặc biệt danh của cậu trước khi mở bao nha.");
      return;
    }
    if (campaign.requiresPin && !pin.trim()) {
      setDrawError("Vui lòng nhập mã mở phong bao.");
      return;
    }

    setDrawing(true);
    try {
      const deviceToken = getOrCreateDeviceToken();
      const res = await fetch(
        `/api/public/lixi/${encodeURIComponent(campaign.code)}/claim`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            recipientName: recipientName.trim(),
            pin: pin.trim(),
            deviceToken,
          }),
        }
      );

      const data = await res.json();
      if (!res.ok) {
        setDrawError(data.error || "Không thể mở phong bao lúc này.");
        return;
      }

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
      if (!data.alreadyClaimed) {
        setJustOpened(true);
      }
    } catch {
      setDrawError("Kết nối chập chờn, cậu chạm mở lại thử nha.");
    } finally {
      setDrawing(false);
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

  const openBankSheet = (mode: "bank" | "wish") => {
    setBankFeedback(null);
    setSheetMode(mode);
    setSheetOpen(true);
  };

  const selectedBankInfo = VIETQR_BANKS.find((b) => b.code === bankCode);

  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden flex flex-col items-center px-4 py-8 sm:py-12"
      style={{
        background:
          "radial-gradient(ellipse at 50% 8%, #68121E 0%, #34070D 55%, #1A0306 100%)",
        color: "#FCF5E5",
      }}
    >
      {/* Subtle Silk Lattice Background Pattern */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 opacity-[0.055]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='44' height='44' viewBox='0 0 44 44' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M22 0L44 22L22 44L0 22L22 0ZM22 7L7 22L22 37L37 22L22 7Z' fill='none' stroke='%23F4D48C' stroke-width='1'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Soft Ambient Golden Glow Behind the Envelope */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-16 left-1/2 -translate-x-1/2 w-[360px] h-[360px] rounded-full blur-[110px] opacity-30"
        style={{ background: "#F59E0B" }}
      />

      <div className="relative z-10 w-full max-w-[430px] flex flex-col items-center gap-6">
        {/* Whisper-Minimal Top Bar */}
        <div className="w-full flex items-center justify-between px-1 text-[11px] font-mono-code tracking-[0.14em] uppercase text-[#E7C98B]/85">
          <span>Xuân Đầu Năm · Như Thắng</span>
          <span
            className="px-2.5 py-1 rounded-full tracking-normal font-semibold"
            style={{
              background: "rgba(243, 213, 146, 0.12)",
              border: "1px solid rgba(243, 213, 146, 0.28)",
              color: "#F7DF9C",
            }}
          >
            Còn {campaign.remainingCount}/{campaign.totalSlots} bao
          </span>
        </div>

        {/* ==================== STAGE A: OPENED DÓ-PAPER GIFT CARD ==================== */}
        {myClaim ? (
          <div
            className={`w-full flex flex-col items-center ${
              justOpened ? "animate-fade-in" : ""
            }`}
          >
            {/* Ivory Dó-Paper Letter Card rising out of a Vermilion Envelope Pocket */}
            <div className="relative w-full">
              {/* Main Dó-Paper Keepsake Card */}
              <div
                className="relative w-full rounded-[20px] px-7 pt-10 pb-10 sm:px-9 flex flex-col items-center text-center shadow-2xl"
                style={{
                  background:
                    "linear-gradient(180deg, #FFFDF7 0%, #F9F1E1 100%)",
                  color: "#2A1815",
                  border: "1.5px solid #DFC28B",
                  boxShadow:
                    "0 26px 60px -15px rgba(0, 0, 0, 0.65), inset 0 0 0 5px #FFFDF7, inset 0 0 0 6px rgba(212, 168, 92, 0.35)",
                }}
              >
                {/* 4 Gold Filigree Inner Corners */}
                <div className="absolute top-3.5 left-3.5 text-[#C89D54]/75">
                  <CornerOrnament position="tl" />
                </div>
                <div className="absolute top-3.5 right-3.5 text-[#C89D54]/75">
                  <CornerOrnament position="tr" />
                </div>
                <div className="absolute bottom-3.5 left-3.5 text-[#C89D54]/75">
                  <CornerOrnament position="bl" />
                </div>
                <div className="absolute bottom-3.5 right-3.5 text-[#C89D54]/75">
                  <CornerOrnament position="br" />
                </div>

                {/* Traditional Square Vermilion Cinnabar Stamp (Unclipped!) */}
                <div className="flex flex-col items-center gap-2">
                  <div
                    lang="zh"
                    className="w-[50px] h-[50px] rounded-[8px] flex items-center justify-center select-none -rotate-2"
                    style={{
                      background: "#C21D2B",
                      color: "#FFFDF7",
                      border: "2px solid #991420",
                      boxShadow:
                        "inset 0 0 0 2px #FFFDF7, 0 4px 12px rgba(194, 29, 43, 0.24)",
                    }}
                  >
                    <span className="text-[26px] font-bold leading-none">
                      {myClaim.seal}
                    </span>
                  </div>
                  <span className="font-mono-code text-[10.5px] uppercase tracking-[0.18em] text-[#9E2A2B] font-semibold">
                    Ấn triện · {myClaim.sealReading}
                  </span>
                </div>

                {/* Campaign & Recipient Subtitle */}
                <div className="mt-4 text-[13px] text-[#7A5C4F]">
                  {campaign.title} · Gửi <b className="text-[#2A1815]">{myClaim.recipientName}</b>
                </div>

                {myClaim.tierLabel ? (
                  <span
                    className="mt-2 inline-block px-3 py-0.5 rounded-full text-[11.5px] font-semibold"
                    style={{
                      background: "#F7E7C4",
                      color: "#8A4B08",
                      border: "1px solid #E3C27D",
                    }}
                  >
                    {myClaim.tierLabel}
                  </span>
                ) : null}

                {/* Hero Lucky Money Amount */}
                <div
                  className="mt-2.5 mb-3 font-display font-bold text-[44px] sm:text-[50px] leading-none tracking-[-0.02em]"
                  style={{ color: "#B81826" }}
                >
                  {myClaim.amount > 0 ? formatVnd(myClaim.amount) : "Lộc Bình An"}
                </div>

                <GoldDivider color="#CCA25A" />

                {/* Fortune Blessing Quote */}
                <p className="m-0 mt-4 text-[15px] leading-[1.78] text-[#3F2A24] max-w-[330px]">
                  “{myClaim.fortuneText}”
                </p>

                <div className="mt-3 font-hand text-[22px] text-[#B81826] -rotate-1 select-none">
                  — Chúc mừng năm mới, Như Thắng
                </div>

                {/* Progressive Payout Action Strip (Clean, Zero Form Clutter!) */}
                <div className="w-full mt-6 pt-5 border-t border-[#E8D8BC] flex flex-col gap-2.5">
                  {myClaim.amount > 0 ? (
                    myClaim.paid ? (
                      <div
                        className="w-full rounded-[12px] px-4 py-3 text-[13px] flex items-center justify-between"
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
                        className="w-full rounded-[12px] px-4 py-3 text-left flex items-center justify-between gap-2"
                        style={{
                          background: "#F5ECDC",
                          border: "1px solid #E2CCA5",
                        }}
                      >
                        <div className="flex flex-col">
                          <span className="text-[11px] uppercase font-mono-code tracking-wider text-[#8C683A]">
                            Chờ chủ xị chuyển lộc
                          </span>
                          <span className="text-[13.5px] font-semibold text-[#2A1815]">
                            {myClaim.bankName} ·{" "}
                            <span className="font-mono-code">
                              {myClaim.bankAccount}
                            </span>
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => openBankSheet("bank")}
                          className="px-3 py-1.5 rounded-[8px] text-[12px] font-semibold cursor-pointer"
                          style={{
                            background: "#FFFDF7",
                            color: "#9E1B28",
                            border: "1px solid #DEC69C",
                          }}
                        >
                          Đổi STK
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openBankSheet("bank")}
                        className="w-full h-[46px] rounded-[12px] font-display font-bold text-[15px] cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 shadow-md"
                        style={{
                          background:
                            "linear-gradient(135deg, #C81D2B 0%, #99121E 100%)",
                          color: "#FFF9EC",
                          border: "1px solid #E5B96E",
                        }}
                      >
                        Nhập tài khoản nhận lộc →
                      </button>
                    )
                  ) : null}

                  {/* Secondary Wish Link / Preview */}
                  <button
                    type="button"
                    onClick={() => openBankSheet("wish")}
                    className="text-[13px] font-medium cursor-pointer py-1 transition-opacity hover:opacity-80"
                    style={{ color: "#7C5846" }}
                  >
                    {myClaim.wishMessage
                      ? `Lời chúc đã gửi: “${myClaim.wishMessage}” (Sửa)`
                      : "Viết lời chúc đầu năm gửi lại cho Thắng ✎"}
                  </button>
                </div>
              </div>

              {/* Decorative Red Envelope Pocket Lip Tucked Under the Card */}
              <div
                aria-hidden="true"
                className="mx-3 h-4 rounded-b-[16px]"
                style={{
                  background:
                    "linear-gradient(180deg, #A31320 0%, #7D0C16 100%)",
                  borderLeft: "1px solid rgba(235, 199, 128, 0.45)",
                  borderRight: "1px solid rgba(235, 199, 128, 0.45)",
                  borderBottom: "1.5px solid rgba(235, 199, 128, 0.55)",
                }}
              />
            </div>
          </div>
        ) : (
          /* ==================== STAGE B: SEALED RED ENVELOPE ==================== */
          <div
            className="relative w-full rounded-[24px] p-3.5 shadow-2xl"
            style={{
              background:
                "linear-gradient(165deg, #C41A28 0%, #98101C 58%, #7C0B15 100%)",
              border: "1.5px solid #E6C17A",
              boxShadow:
                "0 28px 65px -16px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255, 236, 191, 0.35)",
            }}
          >
            {/* Inner Gold Foil Frame */}
            <div
              className="relative w-full rounded-[17px] px-7 pt-9 pb-10 flex flex-col items-center text-center"
              style={{
                border: "1px solid rgba(244, 212, 140, 0.36)",
              }}
            >
              {/* 4 Gold Filigree Corner Ornaments */}
              <div className="absolute top-2.5 left-2.5 text-[#F4D48C]/75">
                <CornerOrnament position="tl" />
              </div>
              <div className="absolute top-2.5 right-2.5 text-[#F4D48C]/75">
                <CornerOrnament position="tr" />
              </div>
              <div className="absolute bottom-2.5 left-2.5 text-[#F4D48C]/75">
                <CornerOrnament position="bl" />
              </div>
              <div className="absolute bottom-2.5 right-2.5 text-[#F4D48C]/75">
                <CornerOrnament position="br" />
              </div>

              {/* Envelope Flap Curve + Unclipped Gold Coin Medallion */}
              <div className="w-full flex flex-col items-center">
                <span className="font-mono-code text-[10.5px] uppercase tracking-[0.2em] text-[#F4D48C]/90">
                  Phong Bao Khai Xuân
                </span>

                <h1 className="m-0 mt-2 font-display font-bold text-[26px] sm:text-[28px] leading-[1.24] text-[#FFF8EA]">
                  {campaign.title}
                </h1>

                {/* Gold Flap Arc + Embossed 福 Medallion */}
                <div className="relative w-full my-5 flex items-center justify-center">
                  <svg
                    viewBox="0 0 320 34"
                    className="w-full h-[34px] overflow-visible"
                    aria-hidden="true"
                  >
                    <path
                      d="M 4 4 Q 160 36 316 4"
                      fill="none"
                      stroke="rgba(244, 212, 140, 0.55)"
                      strokeWidth="1.5"
                    />
                  </svg>

                  <div
                    className="absolute w-[58px] h-[58px] rounded-full flex items-center justify-center select-none"
                    style={{
                      background:
                        "radial-gradient(circle at 32% 28%, #FFF0B8 0%, #E7B960 55%, #B7832C 100%)",
                      color: "#6E0B14",
                      border: "2px solid #FFF6D6",
                      boxShadow:
                        "0 10px 22px rgba(0, 0, 0, 0.38), inset 0 0 0 3px rgba(110, 11, 20, 0.16)",
                    }}
                  >
                    <span lang="zh" className="text-[28px] font-bold leading-none">
                      福
                    </span>
                  </div>
                </div>

                {/* Host Message from Thắng */}
                <p className="m-0 mt-3 text-[14.5px] leading-[1.72] text-[#FCEFD9]/95 max-w-[310px]">
                  “{campaign.hostMessage}”
                </p>
                <span className="mt-1.5 font-hand text-[21px] text-[#F5D693]">
                  — Như Thắng
                </span>
              </div>

              {/* Interactive Area: Countdown / Status / Draw Inputs */}
              <div className="w-full mt-6">
                {isWaitingForStart && startsAtMs ? (
                  <div
                    className="rounded-[14px] p-4 text-center flex flex-col gap-1"
                    style={{
                      background: "rgba(32, 3, 7, 0.36)",
                      border: "1px solid rgba(244, 212, 140, 0.28)",
                    }}
                  >
                    <span className="text-[12px] text-[#F4D48C]">
                      Chờ tới giờ khai xuân mở bao
                    </span>
                    <div className="font-mono-code font-bold text-[28px] tracking-wider text-[#FFF9EB]">
                      {formatCountdown(startsAtMs - nowMs)}
                    </div>
                    <span className="text-[11.5px] text-[#EED9B9]/80">
                      Mở lúc {formatDateTime(campaign.startsAt!)}
                    </span>
                  </div>
                ) : isExpired ? (
                  <div
                    className="rounded-[14px] p-4 text-center"
                    style={{
                      background: "rgba(32, 3, 7, 0.36)",
                      border: "1px solid rgba(244, 212, 140, 0.28)",
                    }}
                  >
                    <div className="font-semibold text-[15px] text-[#F4D48C]">
                      Đợt lì xì này đã khép lại
                    </div>
                    <p className="m-0 mt-1 text-[13px] text-[#EED9B9]/85">
                      Chúc cậu một năm mới bình an và vạn sự hanh thông.
                    </p>
                  </div>
                ) : campaign.status === "paused" ? (
                  <div
                    className="rounded-[14px] p-4 text-center"
                    style={{
                      background: "rgba(32, 3, 7, 0.36)",
                      border: "1px solid rgba(244, 212, 140, 0.28)",
                    }}
                  >
                    <div className="font-semibold text-[15px] text-[#F4D48C]">
                      Phong bao đang tạm khóa niêm phong
                    </div>
                    <p className="m-0 mt-1 text-[13px] text-[#EED9B9]/85">
                      Chờ Như Thắng mở phát lộc rồi quay lại nha!
                    </p>
                  </div>
                ) : campaign.remainingCount <= 0 || campaign.status === "closed" ? (
                  <div
                    className="rounded-[14px] p-4 text-center"
                    style={{
                      background: "rgba(32, 3, 7, 0.36)",
                      border: "1px solid rgba(244, 212, 140, 0.28)",
                    }}
                  >
                    <div className="font-semibold text-[15.5px] text-[#F4D48C]">
                      Đã trao hết {campaign.totalSlots} phong bao đầu xuân
                    </div>
                    <p className="m-0 mt-1 text-[13px] text-[#EED9B9]/85">
                      Chúc cậu năm mới thật nhiều niềm vui và may mắn!
                    </p>
                  </div>
                ) : (
                  <form
                    onSubmit={handleOpenEnvelope}
                    className="flex flex-col gap-3 text-left"
                  >
                    <div className="flex flex-col gap-1">
                      <label className="text-[12px] font-medium text-[#F5D89A] pl-1">
                        Tên hoặc biệt danh của cậu
                      </label>
                      <input
                        type="text"
                        value={recipientName}
                        onChange={(e) => setRecipientName(e.target.value)}
                        placeholder="Nhập tên để ghi lên thiệp lộc..."
                        maxLength={50}
                        required
                        className="h-[44px] px-3.5 rounded-[11px] text-[14.5px] text-[#FFF9EC] placeholder:text-[#E7C89E]/50 outline-none transition-colors"
                        style={{
                          background: "rgba(34, 4, 8, 0.42)",
                          border: "1px solid rgba(244, 212, 140, 0.38)",
                        }}
                      />
                    </div>

                    {campaign.requiresPin && (
                      <div className="flex flex-col gap-1">
                        <label className="text-[12px] font-medium text-[#F5D89A] pl-1">
                          Mã mở phong bao
                          {campaign.pinHint ? ` (${campaign.pinHint})` : ""}
                        </label>
                        <input
                          type="text"
                          value={pin}
                          onChange={(e) => setPin(e.target.value)}
                          placeholder="Nhập mật khẩu chủ xị gửi..."
                          required
                          className="h-[44px] px-3.5 rounded-[11px] text-[14.5px] text-[#FFF9EC] placeholder:text-[#E7C89E]/50 outline-none"
                          style={{
                            background: "rgba(34, 4, 8, 0.42)",
                            border: "1px solid rgba(244, 212, 140, 0.38)",
                          }}
                        />
                      </div>
                    )}

                    {drawError && (
                      <div
                        className="rounded-[10px] px-3 py-2 text-[12.5px] font-medium text-center"
                        style={{
                          background: "rgba(255, 248, 234, 0.94)",
                          color: "#8E111D",
                        }}
                      >
                        {drawError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={drawing}
                      className="mt-1.5 h-[48px] rounded-[12px] font-display font-bold text-[15.5px] cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60"
                      style={{
                        background:
                          "linear-gradient(135deg, #F9E2A2 0%, #D7A247 100%)",
                        color: "#43070D",
                        border: "1px solid #FFF4D2",
                        boxShadow: "0 10px 24px -6px rgba(0, 0, 0, 0.45)",
                      }}
                    >
                      {drawing ? "Đang mở niêm phong..." : "Mở phong bao nhận lộc"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== BẢNG LỘC ĐẦU NĂM (MATCHED LACQUER PANEL) ==================== */}
        <section
          className="w-full rounded-[18px] px-5 py-5 flex flex-col gap-3.5"
          style={{
            background: "rgba(46, 7, 13, 0.62)",
            border: "1px solid rgba(235, 199, 128, 0.22)",
            backdropFilter: "blur(10px)",
          }}
        >
          <div className="flex items-center justify-between">
            <span className="font-mono-code text-[11px] font-semibold uppercase tracking-[0.16em] text-[#EBC882]">
              Bảng lộc đầu năm ({leaderboard.length}/{campaign.totalSlots})
            </span>
          </div>

          {leaderboard.length === 0 ? (
            <div className="py-4 text-center text-[13.5px] text-[#DEC7AC]/75">
              Chưa có ai mở hàng — cậu bóc phong bao đầu tiên lấy hên nha!
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-[#F4D48C]/12">
              {leaderboard.map((item) => (
                <div
                  key={item.id}
                  className="py-3 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span
                      lang="zh"
                      className="w-8 h-8 rounded-[7px] shrink-0 flex items-center justify-center font-bold text-[15px] mt-0.5"
                      style={{
                        background: "rgba(200, 29, 43, 0.65)",
                        color: "#F9E2A2",
                        border: "1px solid rgba(244, 212, 140, 0.35)",
                      }}
                    >
                      {item.seal}
                    </span>

                    <div className="flex flex-col gap-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-[14px] text-[#FFF7E8]">
                          {item.recipientName}
                        </span>
                        {item.isTopWinner && (
                          <span
                            className="inline-flex items-center gap-1 text-[10.5px] font-semibold px-2 py-0.5 rounded-full"
                            style={{
                              background: "rgba(245, 211, 134, 0.18)",
                              color: "#F9E2A2",
                              border: "1px solid rgba(245, 211, 134, 0.4)",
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
                        <p className="m-0 text-[12.5px] leading-relaxed text-[#EAD8C0]">
                          “{item.wishMessage}”
                        </p>
                      ) : null}

                      <span className="font-mono-code text-[10.5px] text-[#C8AE92]/75">
                        {formatDateTime(item.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="text-right shrink-0 flex flex-col items-end gap-0.5">
                    {campaign.showLeaderboardAmounts &&
                    item.amount !== undefined ? (
                      <span className="font-mono-code font-bold text-[14px] text-[#F7DF9C]">
                        {item.amount > 0 ? formatVnd(item.amount) : "Lộc Bình An"}
                      </span>
                    ) : (
                      <span className="font-mono-code text-[11.5px] text-[#EBC882]">
                        Đã nhận lộc
                      </span>
                    )}

                    {item.paid && (
                      <span className="text-[10.5px] text-[#6EE7B7]">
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
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[420px] rounded-[20px] p-6 flex flex-col gap-4 shadow-2xl animate-fade-in"
            style={{
              background: "#FFFDF7",
              color: "#2A1815",
              border: "1.5px solid #DFC28B",
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-mono-code text-[10.5px] uppercase tracking-[0.16em] text-[#B81826] font-semibold">
                  {sheetMode === "bank"
                    ? `Nhận lộc ${formatVnd(myClaim.amount)}`
                    : "Lời chúc đầu xuân"}
                </span>
                <h3 className="m-0 mt-0.5 font-display font-bold text-[19px] text-[#2A1815]">
                  {sheetMode === "bank"
                    ? "Tài khoản nhận chuyển khoản"
                    : "Nhắn gửi lời chúc tới Như Thắng"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label="Đóng"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[18px] cursor-pointer text-[#7A5C4F] hover:bg-[#F3E9D6]"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveBankAndWish} className="flex flex-col gap-3.5">
              {sheetMode === "bank" && myClaim.amount > 0 && !myClaim.paid && (
                <>
                  <p className="m-0 text-[12px] leading-relaxed text-[#7A5C4F]">
                    Thông tin này chỉ hiển thị riêng cho Như Thắng để quét mã VietQR, tuyệt đối không công khai trên bảng lộc.
                  </p>

                  <div className="flex flex-col gap-1">
                    <label className="text-[12.5px] font-semibold text-[#3F2A24]">
                      Ngân hàng / Ví điện tử
                    </label>
                    <select
                      value={bankCode}
                      onChange={(e) => setBankCode(e.target.value)}
                      className="h-[42px] px-3 rounded-[10px] text-[14px] bg-white text-[#2A1815] border border-[#D8C29D] outline-none"
                    >
                      {VIETQR_BANKS.map((b) => (
                        <option key={b.code} value={b.code}>
                          {b.shortName} — {b.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[12.5px] font-semibold text-[#3F2A24]">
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
                      className="h-[42px] px-3.5 rounded-[10px] text-[14px] font-mono-code bg-white text-[#2A1815] border border-[#D8C29D] outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[12.5px] font-semibold text-[#3F2A24]">
                      Chủ tài khoản (in hoa không dấu)
                    </label>
                    <input
                      type="text"
                      value={accountHolder}
                      onChange={(e) => setAccountHolder(e.target.value)}
                      placeholder="VD: NGUYEN VAN A"
                      className="h-[42px] px-3.5 rounded-[10px] text-[14px] font-mono-code uppercase bg-white text-[#2A1815] border border-[#D8C29D] outline-none"
                    />
                  </div>
                </>
              )}

              <div className="flex flex-col gap-1">
                <label className="text-[12.5px] font-semibold text-[#3F2A24]">
                  Lời chúc đầu năm gửi Thắng (tuỳ chọn)
                </label>
                <textarea
                  rows={2}
                  value={wishMessage}
                  onChange={(e) => setWishMessage(e.target.value)}
                  placeholder="Chúc Thắng năm mới..."
                  className="p-3 rounded-[10px] text-[14px] bg-white text-[#2A1815] border border-[#D8C29D] resize-y outline-none"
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
                  className="h-[42px] px-4 rounded-[10px] text-[13.5px] font-semibold cursor-pointer"
                  style={{
                    background: "#F4ECE0",
                    color: "#4A352C",
                  }}
                >
                  Đóng
                </button>
                <button
                  type="submit"
                  disabled={savingBank}
                  className="h-[42px] px-5 rounded-[10px] text-[13.5px] font-semibold cursor-pointer disabled:opacity-60"
                  style={{
                    background: "#B81826",
                    color: "#FFFDF7",
                  }}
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
