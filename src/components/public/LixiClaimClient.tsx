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

  // Bank & wish submission form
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
  const [editingBank, setEditingBank] = useState(
    !Boolean(initialMyClaim?.bankAccount)
  );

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
              setEditingBank(!Boolean(data.myClaim.bankAccount));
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
      setDrawError("Nhập tên hoặc biệt danh của cậu trước khi mở bao nha!");
      return;
    }
    if (campaign.requiresPin && !pin.trim()) {
      setDrawError("Đợt lì xì này có mã mở bao — nhập mã bên dưới nha!");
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
      setEditingBank(!Boolean(claimed.bankAccount));

      if (data.campaign) setCampaign(data.campaign);
      if (data.leaderboard) setLeaderboard(data.leaderboard);
      if (!data.alreadyClaimed) {
        setJustOpened(true);
      }
    } catch {
      setDrawError("Kết nối chập chờn, cậu bấm mở lại thử nha!");
    } finally {
      setDrawing(false);
    }
  };

  const handleSaveBankAndWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!myClaim) return;
    setBankFeedback(null);

    if (myClaim.amount > 0 && !myClaim.paid && !bankAccount.trim()) {
      setBankFeedback({
        type: "err",
        text: "Nhập số tài khoản (hoặc SĐT MoMo) để Thắng chuyển lộc nha!",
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
            bankCode,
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
      setEditingBank(false);
      setBankFeedback({
        type: "ok",
        text:
          myClaim.amount > 0
            ? "Đã gửi thông tin nhận lộc & lời chúc tới Như Thắng! 🧧"
            : "Đã gửi lời chúc năm mới tới Như Thắng! ✿",
      });
    } catch {
      setBankFeedback({
        type: "err",
        text: "Lỗi kết nối, cậu bấm gửi lại giúp nha.",
      });
    } finally {
      setSavingBank(false);
    }
  };

  const selectedBankInfo = VIETQR_BANKS.find((b) => b.code === bankCode);
  const progressPct =
    campaign.totalSlots > 0
      ? Math.min(100, Math.round((campaign.claimedCount / campaign.totalSlots) * 100))
      : 0;

  return (
    <div className="max-w-[780px] mx-auto w-full flex flex-col gap-9 pt-2 pb-10">
      {/* Top Festive Eyebrow */}
      <div className="text-center flex flex-col items-center gap-2">
        <span
          className="inline-flex items-center gap-2 font-mono-code text-[12px] font-semibold px-3.5 py-1 rounded-full"
          style={{
            background: "#FCEAE6",
            color: "#B91C2E",
            border: "1px solid #F5C2C7",
          }}
        >
          <span>🧧 PHONG BAO KHAI XUÂN</span>
          <span>·</span>
          <span>
            Còn {campaign.remainingCount}/{campaign.totalSlots} bao
          </span>
        </span>

        <h1 className="m-0 font-display font-bold text-[28px] sm:text-[34px] leading-[1.22]">
          {campaign.title}
        </h1>
      </div>

      {/* STAGE A: User already opened an envelope */}
      {myClaim ? (
        <div
          className="relative rounded-[22px] overflow-hidden shadow-xl transition-all"
          style={{
            background: "#FFFDF7",
            color: "#241614",
            border: "2px solid #E6C79C",
          }}
        >
          {/* Red & Gold Lacquer Header */}
          <div
            className="relative pt-7 pb-10 px-6 text-center overflow-hidden"
            style={{
              background: "linear-gradient(145deg, #CF1E33 0%, #961322 100%)",
              color: "#FFFDF7",
            }}
          >
            {justOpened && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-30"
              >
                <div className="w-64 h-64 rounded-full bg-[#FBBF24] blur-3xl animate-pulse" />
              </div>
            )}

            <span className="font-mono-code text-[11px] uppercase tracking-[0.16em] text-[#FDE68A]">
              Lộc Đầu Năm Dành Tặng {myClaim.recipientName}
            </span>

            {myClaim.tierLabel ? (
              <div className="mt-2">
                <span className="inline-block px-3 py-0.5 rounded-full text-[12px] font-semibold bg-[#FBBF24] text-[#7F1D1D]">
                  ✨ {myClaim.tierLabel}
                </span>
              </div>
            ) : null}

            <div className="mt-3 font-display font-bold text-[42px] sm:text-[52px] leading-none tracking-tight text-[#FEF08A] drop-shadow-sm">
              {myClaim.amount > 0 ? formatVnd(myClaim.amount) : "Lộc Bình An ✿"}
            </div>

            {/* Carved Seal Medallion */}
            <div
              className="absolute left-1/2 -bottom-6 -translate-x-1/2 w-13 h-13 rounded-[12px] rotate-3 flex items-center justify-center shadow-lg"
              style={{
                background: "#FBBF24",
                color: "#7F1D1D",
                border: "2.5px solid #FFFDF7",
              }}
            >
              <span lang="zh" className="text-[26px] font-bold leading-none">
                {myClaim.seal}
              </span>
            </div>
          </div>

          {/* Do-Paper Fortune & Bank Submission Body */}
          <div className="pt-11 pb-7 px-6 sm:px-9 flex flex-col gap-6">
            {/* Fortune Blessing */}
            <div className="text-center flex flex-col items-center gap-2.5">
              <span
                className="font-mono-code text-[11px] px-3 py-0.5 rounded-full font-semibold"
                style={{ background: "#FCEAE6", color: "#B91C2E" }}
              >
                Ấn triện: {myClaim.sealReading}
              </span>

              <p className="m-0 max-w-[540px] text-[16px] leading-[1.75] text-[#3B2822]">
                “{myClaim.fortuneText}”
              </p>

              <span className="font-hand text-[22px] text-[#C81E32] -rotate-1">
                — Chúc mừng năm mới, Như Thắng ✿
              </span>
            </div>

            {/* Transfer Status Banner */}
            {myClaim.amount > 0 && (
              <div
                className="rounded-[12px] px-4 py-3 text-[14px] flex flex-wrap items-center justify-between gap-2"
                style={
                  myClaim.paid
                    ? {
                        background: "#DCFCE7",
                        color: "#14532D",
                        border: "1px solid #86EFAC",
                      }
                    : myClaim.bankAccount
                      ? {
                          background: "#FEF3C7",
                          color: "#78350F",
                          border: "1px solid #FDE68A",
                        }
                      : {
                          background: "#FCEAE6",
                          color: "#991B1B",
                          border: "1px solid #FECACA",
                        }
                }
              >
                {myClaim.paid ? (
                  <span>
                    <b>✓ Như Thắng đã chuyển lộc!</b> Cậu kiểm tra tài khoản{" "}
                    <b>{myClaim.bankName}</b> nha.
                  </span>
                ) : myClaim.bankAccount ? (
                  <span>
                    <b>⏳ Đã ghi nhận tài khoản ({myClaim.bankName} · {myClaim.bankAccount})</b>{" "}
                    — chờ Thắng quét QR chuyển lộc nha!
                  </span>
                ) : (
                  <span>
                    <b>👇 Điền tài khoản ngân hàng / MoMo</b> bên dưới để Thắng chuyển lộc cho cậu nhé!
                  </span>
                )}

                {!myClaim.paid && myClaim.bankAccount && !editingBank && (
                  <button
                    type="button"
                    onClick={() => setEditingBank(true)}
                    className="text-[13px] font-semibold underline cursor-pointer"
                  >
                    Sửa STK
                  </button>
                )}
              </div>
            )}

            {/* Bank & Wish Form */}
            <form
              onSubmit={handleSaveBankAndWish}
              className="rounded-[14px] p-5 flex flex-col gap-4"
              style={{
                background: "#FAF4E8",
                border: "1px solid #E8D8BE",
              }}
            >
              {myClaim.amount > 0 && !myClaim.paid && editingBank && (
                <>
                  <div className="flex flex-col gap-0.5">
                    <h3 className="m-0 font-display font-bold text-[16px] text-[#241614]">
                      Thông tin nhận chuyển khoản lì xì
                    </h3>
                    <span className="text-[12px] text-[#6B564D]">
                      🔒 Chỉ một mình Thắng thấy thông tin này để quét mã VietQR, tuyệt đối không hiển thị công khai.
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-[13px] font-semibold text-[#3B2822]">
                        Ngân hàng / Ví điện tử
                      </label>
                      <select
                        value={bankCode}
                        onChange={(e) => setBankCode(e.target.value)}
                        className="h-[42px] px-3 rounded-[10px] text-[14px] bg-white text-[#241614] border border-[#DEC9A8]"
                      >
                        {VIETQR_BANKS.map((b) => (
                          <option key={b.code} value={b.code}>
                            {b.shortName} — {b.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[13px] font-semibold text-[#3B2822]">
                        {selectedBankInfo?.isWallet
                          ? "Số điện thoại ví MoMo *"
                          : "Số tài khoản *"}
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
                        className="h-[42px] px-3.5 rounded-[10px] text-[14px] font-mono-code bg-white text-[#241614] border border-[#DEC9A8]"
                      />
                    </div>

                    <div className="sm:col-span-2 flex flex-col gap-1">
                      <label className="text-[13px] font-semibold text-[#3B2822]">
                        Tên chủ tài khoản (in hoa không dấu, giúp Thắng đối chiếu)
                      </label>
                      <input
                        type="text"
                        value={accountHolder}
                        onChange={(e) => setAccountHolder(e.target.value)}
                        placeholder="VD: NGUYEN VAN A"
                        className="h-[42px] px-3.5 rounded-[10px] text-[14px] font-mono-code uppercase bg-white text-[#241614] border border-[#DEC9A8]"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="flex flex-col gap-1">
                <label className="text-[13px] font-semibold text-[#3B2822]">
                  Nhắn một lời chúc đầu năm gửi lại cho Thắng ✿
                </label>
                <textarea
                  rows={2}
                  value={wishMessage}
                  onChange={(e) => setWishMessage(e.target.value)}
                  placeholder="Viết vài chữ chúc Tết đầu xuân..."
                  className="p-3 rounded-[10px] text-[14px] bg-white text-[#241614] border border-[#DEC9A8] resize-y"
                />
              </div>

              {bankFeedback && (
                <div
                  className="text-[13px] font-semibold px-3 py-2 rounded-[8px]"
                  style={
                    bankFeedback.type === "ok"
                      ? { background: "#DCFCE7", color: "#166534" }
                      : { background: "#FEE2E2", color: "#991B1B" }
                  }
                >
                  {bankFeedback.text}
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={savingBank}
                  className="min-h-[42px] px-5 rounded-[10px] text-[14px] font-semibold cursor-pointer disabled:opacity-60"
                  style={{
                    background: "#C81E32",
                    color: "#FFFDF7",
                  }}
                >
                  {savingBank
                    ? "Đang gửi..."
                    : myClaim.amount > 0 && !myClaim.paid && editingBank
                      ? "Gửi STK nhận lộc & lời chúc 🧧"
                      : "Cập nhật lời chúc Tết ✿"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : (
        /* STAGE B: Sealed Red Envelope Waiting to Be Unsealed */
        <div
          className="relative max-w-[490px] mx-auto w-full rounded-[24px] overflow-hidden shadow-2xl"
          style={{
            background: "linear-gradient(160deg, #D91E36 0%, #9E1324 100%)",
            color: "#FFFDF7",
            border: "2px solid #FBBF24",
            boxShadow: "0 22px 48px -14px rgba(158, 19, 36, 0.52)",
          }}
        >
          {/* Decorative Curved Envelope Top Flap */}
          <div
            className="relative pt-7 pb-10 px-7 text-center"
            style={{
              background: "linear-gradient(180deg, #B81428 0%, #A31223 100%)",
              borderBottom: "2px solid rgba(253, 230, 138, 0.55)",
              borderRadius: "0 0 50% 50% / 0 0 28px 28px",
            }}
          >
            <div className="font-mono-code text-[11px] uppercase tracking-[0.16em] text-[#FDE68A]/90">
              Thiệp Lộc Đầu Xuân · nhuthang.me
            </div>

            <p className="m-0 mt-3 text-[16px] leading-[1.7] text-[#FFFBEB]">
              “{campaign.hostMessage}”
            </p>

            <div className="mt-2 font-hand text-[22px] text-[#FDE68A]">
              — Như Thắng
            </div>

            {/* Gold Wax Seal Button Medallion on the Flap */}
            <div
              className="absolute left-1/2 -bottom-7 -translate-x-1/2 w-14 h-14 rounded-full flex items-center justify-center shadow-lg select-none"
              style={{
                background: "radial-gradient(circle at 30% 30%, #FDE047, #D97706)",
                color: "#7F1D1D",
                border: "2.5px solid #FFFBEB",
              }}
            >
              <span lang="zh" className="text-[26px] font-bold leading-none">
                福
              </span>
            </div>
          </div>

          {/* Envelope Lower Body */}
          <div className="pt-11 pb-7 px-6 sm:px-8 flex flex-col gap-4">
            {/* Remaining Envelopes Progress Bar */}
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[12px] text-[#FDE68A]">
                <span>Tiến độ bóc lộc</span>
                <span className="font-mono-code font-semibold">
                  Đã bóc {campaign.claimedCount}/{campaign.totalSlots} bao
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-black/25 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${progressPct}%`,
                    background: "linear-gradient(90deg, #FDE047, #F59E0B)",
                  }}
                />
              </div>
            </div>

            {/* Status Checks: Waiting Countdown / Paused / Expired / Sold Out / Active Form */}
            {isWaitingForStart && startsAtMs ? (
              <div className="rounded-[14px] p-5 text-center bg-black/20 border border-[#FDE68A]/30 flex flex-col gap-1.5">
                <span className="text-[13px] text-[#FDE68A]">
                  ⏳ Chưa tới giờ khai xuân mở bao
                </span>
                <div className="font-mono-code font-bold text-[30px] tracking-wider text-white">
                  {formatCountdown(startsAtMs - nowMs)}
                </div>
                <span className="text-[12px] text-[#FFFBEB]/80">
                  Mở lúc {formatDateTime(campaign.startsAt!)}
                </span>
              </div>
            ) : isExpired ? (
              <div className="rounded-[14px] p-5 text-center bg-black/20 border border-[#FDE68A]/30">
                <div className="font-semibold text-[16px] text-[#FDE68A]">
                  Đợt lì xì này đã khép lại rồi
                </div>
                <p className="m-0 mt-1 text-[13px] text-[#FFFBEB]/85">
                  Hẹn cậu dịp khai xuân tiếp theo nha!
                </p>
              </div>
            ) : campaign.status === "paused" ? (
              <div className="rounded-[14px] p-5 text-center bg-black/20 border border-[#FDE68A]/30">
                <div className="font-semibold text-[16px] text-[#FDE68A]">
                  ⏸ Chủ xị đang tạm dừng phát bao
                </div>
                <p className="m-0 mt-1 text-[13px] text-[#FFFBEB]/85">
                  Chờ Như Thắng mở lại rồi vào bóc lộc nha!
                </p>
              </div>
            ) : campaign.remainingCount <= 0 || campaign.status === "closed" ? (
              <div className="rounded-[14px] p-5 text-center bg-black/20 border border-[#FDE68A]/30">
                <div className="font-semibold text-[17px] text-[#FDE68A]">
                  Đã hết sạch {campaign.totalSlots} phong bao mất rồi!
                </div>
                <p className="m-0 mt-1 text-[13px] text-[#FFFBEB]/85">
                  Chúc cậu năm mới thật nhiều niềm vui và vạn sự bình an nha ✿
                </p>
              </div>
            ) : (
              <form onSubmit={handleOpenEnvelope} className="flex flex-col gap-3.5 pt-1">
                <div className="flex flex-col gap-1">
                  <label className="text-[13px] font-semibold text-[#FEF08A]">
                    Tên hoặc nickname của cậu
                  </label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="VD: Minh Anh, Hoàng..."
                    maxLength={50}
                    required
                    className="h-[44px] px-3.5 rounded-[11px] text-[15px] bg-[#FFFDF7] text-[#241614] border border-[#FDE68A] outline-none"
                  />
                </div>

                {campaign.requiresPin && (
                  <div className="flex flex-col gap-1">
                    <label className="text-[13px] font-semibold text-[#FEF08A]">
                      Mã mở bao lì xì 🔒
                    </label>
                    {campaign.pinHint ? (
                      <span className="text-[12px] text-[#FFFBEB]/90">
                        💡 Gợi ý: {campaign.pinHint}
                      </span>
                    ) : null}
                    <input
                      type="text"
                      value={pin}
                      onChange={(e) => setPin(e.target.value)}
                      placeholder="Nhập mật khẩu hoặc đáp án..."
                      required
                      className="h-[44px] px-3.5 rounded-[11px] text-[15px] bg-[#FFFDF7] text-[#241614] border border-[#FDE68A] outline-none"
                    />
                  </div>
                )}

                {drawError && (
                  <div className="rounded-[10px] px-3.5 py-2.5 text-[13px] font-semibold bg-[#FFFBEB] text-[#991B1B]">
                    {drawError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={drawing}
                  className="mt-1 min-h-[48px] rounded-[12px] font-display font-bold text-[16px] cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 shadow-lg"
                  style={{
                    background: "linear-gradient(135deg, #FDE047 0%, #F59E0B 100%)",
                    color: "#7F1D1D",
                    border: "1.5px solid #FFFBEB",
                  }}
                >
                  {drawing ? "Đang mở niêm phong..." : "Bóc phong bao nhận lộc 🧧"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Bảng Lộc Đầu Năm (Public Leaderboard — zero bank info exposed) */}
      <section
        className="rounded-[18px] p-6 flex flex-col gap-4"
        style={{
          background: "var(--surf)",
          border: "1px solid var(--line)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span
              className="font-mono-code text-[11px] font-semibold uppercase tracking-wider"
              style={{ color: "var(--acc)" }}
            >
              BẢNG LỘC ĐẦU NĂM
            </span>
            <h2 className="m-0 font-display font-bold text-[21px]">
              Những người đã mở hàng ({leaderboard.length}/{campaign.totalSlots})
            </h2>
          </div>
        </div>

        {leaderboard.length === 0 ? (
          <div
            className="py-6 text-center text-[14px]"
            style={{ color: "var(--mut)" }}
          >
            Chưa có ai bóc phong bao nào — cậu mở hàng lấy hên đầu năm đi! 🧧
          </div>
        ) : (
          <div className="flex flex-col divide-y" style={{ borderColor: "var(--line)" }}>
            {leaderboard.map((item) => (
              <div
                key={item.id}
                className="py-3.5 flex items-start justify-between gap-3"
                style={{ borderColor: "var(--line)" }}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    lang="zh"
                    className="w-9 h-9 rounded-[9px] shrink-0 flex items-center justify-center font-bold text-[17px]"
                    style={{
                      background: "#FCEAE6",
                      color: "#C81E32",
                      border: "1px solid #F5C2C7",
                    }}
                  >
                    {item.seal}
                  </span>

                  <div className="flex flex-col gap-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <b className="text-[15px]">{item.recipientName}</b>
                      {item.isTopWinner && (
                        <span
                          className="text-[11px] font-semibold px-2 py-0.5 rounded-full"
                          style={{
                            background: "#FEF3C7",
                            color: "#92400E",
                            border: "1px solid #FDE68A",
                          }}
                        >
                          👑 Vua Lì Xì
                        </span>
                      )}
                      {item.tierLabel && (
                        <span
                          className="text-[11px] px-2 py-0.5 rounded-full"
                          style={{
                            background: "var(--soft)",
                            color: "var(--ink)",
                          }}
                        >
                          {item.tierLabel}
                        </span>
                      )}
                    </div>

                    {item.wishMessage ? (
                      <p
                        className="m-0 text-[13.5px] leading-relaxed"
                        style={{ color: "var(--ink)" }}
                      >
                        “{item.wishMessage}”
                      </p>
                    ) : null}

                    <span
                      className="font-mono-code text-[11px]"
                      style={{ color: "var(--mut)" }}
                    >
                      {formatDateTime(item.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0 flex flex-col items-end gap-0.5">
                  {campaign.showLeaderboardAmounts && item.amount !== undefined ? (
                    <span
                      className="font-mono-code font-bold text-[15px]"
                      style={{ color: "#C81E32" }}
                    >
                      {item.amount > 0 ? formatVnd(item.amount) : "Lộc Bình An"}
                    </span>
                  ) : (
                    <span
                      className="font-mono-code text-[12px] font-semibold"
                      style={{ color: "#C81E32" }}
                    >
                      🧧 Đã nhận lộc
                    </span>
                  )}

                  {item.paid && (
                    <span
                      className="text-[11px] font-semibold"
                      style={{ color: "var(--ok)" }}
                    >
                      ✓ Đã trao lộc
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
