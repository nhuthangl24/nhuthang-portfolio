"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type {
  LixiClaim,
  LixiDrawMode,
  LixiTierConfig,
} from "@/types/portfolio";
import type { AdminLixiCampaignView } from "@/lib/lixi-server";
import { buildVietQrUrl, formatVnd, VIETQR_BANKS } from "@/lib/vietqr-banks";
import { formatDateTime } from "@/lib/utils/format";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { useToast } from "@/components/shared/ToastProvider";

const DEFAULT_TIERS: LixiTierConfig[] = [
  { label: "Giải Đặc Biệt · Lộc Vàng", amount: 100_000, count: 1 },
  { label: "Lộc Khai Xuân", amount: 50_000, count: 2 },
  { label: "Lộc May Mắn", amount: 20_000, count: 5 },
  { label: "Quẻ Chúc Bình An", amount: 0, count: 2 },
];

export function AdminLixiClient({
  initialCampaigns,
}: {
  initialCampaigns: AdminLixiCampaignView[];
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [campaigns, setCampaigns] = useState<AdminLixiCampaignView[]>(initialCampaigns);
  const [refreshing, setRefreshing] = useState(false);

  // Create form state
  const [title, setTitle] = useState("");
  const [code, setCode] = useState("");
  const [hostMessage, setHostMessage] = useState(
    "Chúc cậu năm mới vạn sự bình an, công việc hanh thông và luôn nhiều niềm vui!"
  );
  const [mode, setMode] = useState<LixiDrawMode>("random");
  const [totalSlots, setTotalSlots] = useState(10);
  const [totalBudget, setTotalBudget] = useState(200_000);
  const [minAmount, setMinAmount] = useState(10_000);
  const [maxAmount, setMaxAmount] = useState(50_000);
  const [fixedAmount, setFixedAmount] = useState(20_000);
  const [tiers, setTiers] = useState<LixiTierConfig[]>(DEFAULT_TIERS);

  const [showAdvanced, setShowAdvanced] = useState(false);
  const [accessPin, setAccessPin] = useState("");
  const [pinHint, setPinHint] = useState("");
  const [startsAtLocal, setStartsAtLocal] = useState("");
  const [showLeaderboardAmounts, setShowLeaderboardAmounts] = useState(true);
  const [creating, setCreating] = useState(false);

  // Active expanded campaign & modals
  const [expandedId, setExpandedId] = useState<string | null>(
    initialCampaigns[0]?.id || null
  );
  const [deleteTarget, setDeleteTarget] = useState<AdminLixiCampaignView | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [qrClaim, setQrClaim] = useState<{
    campaignTitle: string;
    claim: LixiClaim;
  } | null>(null);

  const previewSummary = useMemo(() => {
    if (mode === "fixed") {
      const slots = Math.max(1, totalSlots || 1);
      const amt = Math.max(0, fixedAmount || 0);
      return {
        slots,
        budget: slots * amt,
        note: `Mỗi người bóc đều nhận đúng ${formatVnd(amt)}`,
      };
    }
    if (mode === "tiered") {
      const slots = tiers.reduce((acc, t) => acc + (Number(t.count) || 0), 0);
      const budget = tiers.reduce(
        (acc, t) => acc + (Number(t.amount) || 0) * (Number(t.count) || 0),
        0
      );
      return {
        slots,
        budget,
        note: `${tiers.length} hạng giải · Đã trộn ngẫu nhiên thứ tự bóc`,
      };
    }
    const slots = Math.max(1, totalSlots || 1);
    const budget = Math.max(0, totalBudget || 0);
    const avg = Math.round(budget / slots);
    return {
      slots,
      budget,
      note: `Trung bình ~${formatVnd(avg)}/bao (dao động ${formatVnd(
        minAmount
      )} – ${formatVnd(maxAmount)}, làm tròn bội số 1.000đ)`,
    };
  }, [mode, totalSlots, totalBudget, minAmount, maxAmount, fixedAmount, tiers]);

  const getShareUrl = (campaignCode: string) => {
    if (typeof window !== "undefined") {
      const host = window.location.host;
      if (host.includes("localhost") || host.includes("127.0.0.1")) {
        return `${window.location.origin}/lixi/${campaignCode}`;
      }
    }
    return `https://me.nhuthangluu.id.vn/lixi/${campaignCode}`;
  };

  const handleCopyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`Đã copy ${label}!`, "success");
    } catch {
      showToast("Không thể copy tự động.", "error");
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/lixi");
      const data = await res.json();
      if (res.ok && Array.isArray(data.campaigns)) {
        setCampaigns(data.campaigns);
        showToast("Đã cập nhật danh sách người nhận lộc.", "success");
      }
    } catch {
      showToast("Không thể tải lại dữ liệu.", "error");
    } finally {
      setRefreshing(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast("Nhập tiêu đề đợt lì xì trước nha!", "error");
      return;
    }

    setCreating(true);
    try {
      const startsAtIso = startsAtLocal
        ? new Date(startsAtLocal).toISOString()
        : null;

      const res = await fetch("/api/admin/lixi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          code: code.trim(),
          hostMessage: hostMessage.trim(),
          mode,
          totalSlots: Number(totalSlots) || 1,
          totalBudget: Number(totalBudget) || 0,
          minAmount: Number(minAmount) || 1000,
          maxAmount: Number(maxAmount) || 1000,
          fixedAmount: Number(fixedAmount) || 0,
          tiers: tiers.map((t) => ({
            label: t.label.trim() || "Lộc Xuân",
            amount: Number(t.amount) || 0,
            count: Math.max(1, Number(t.count) || 1),
          })),
          accessPin: accessPin.trim(),
          pinHint: pinHint.trim(),
          startsAt: startsAtIso,
          showLeaderboardAmounts,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Không thể tạo đợt lì xì.", "error");
        return;
      }

      setCampaigns((prev) => [data.campaign, ...prev]);
      setExpandedId(data.campaign.id);
      setTitle("");
      setCode("");
      setAccessPin("");
      setPinHint("");
      setStartsAtLocal("");
      showToast("Đã tạo link lì xì mới! Copy link gửi bạn bè ngay nha 🧧", "success");
      router.refresh();
    } catch {
      showToast("Lỗi kết nối máy chủ.", "error");
    } finally {
      setCreating(false);
    }
  };

  const handleToggleCampaignStatus = async (camp: AdminLixiCampaignView) => {
    const remaining = camp.remainingEnvelopes?.length ?? Math.max(0, camp.totalSlots - camp.claimedCount);
    if (remaining === 0) {
      showToast("Đợt lì xì này đã hết sạch phong bao rồi.", "error");
      return;
    }
    const nextStatus = camp.status === "paused" ? "active" : "paused";
    try {
      const res = await fetch(`/api/admin/lixi/${camp.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "update_campaign", status: nextStatus }),
      });
      if (!res.ok) {
        showToast("Không thể đổi trạng thái đợt lì xì.", "error");
        return;
      }
      setCampaigns((prev) =>
        prev.map((c) => (c.id === camp.id ? { ...c, status: nextStatus } : c))
      );
      showToast(
        nextStatus === "paused" ? "Đã tạm dừng phát lì xì." : "Đã mở lại đợt lì xì!",
        "success"
      );
    } catch {
      showToast("Lỗi kết nối.", "error");
    }
  };

  const handleToggleLeaderboardAmounts = async (camp: AdminLixiCampaignView) => {
    const nextShow = !camp.showLeaderboardAmounts;
    try {
      const res = await fetch(`/api/admin/lixi/${camp.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_campaign",
          showLeaderboardAmounts: nextShow,
        }),
      });
      if (!res.ok) return;
      setCampaigns((prev) =>
        prev.map((c) =>
          c.id === camp.id ? { ...c, showLeaderboardAmounts: nextShow } : c
        )
      );
      showToast(
        nextShow
          ? "Đã bật hiển thị số tiền trên bảng lộc."
          : "Đã ẩn số tiền trên bảng lộc công khai.",
        "success"
      );
    } catch {
      showToast("Lỗi kết nối.", "error");
    }
  };

  const handleToggleClaimPaid = async (campaignId: string, claim: LixiClaim) => {
    const nextPaid = !claim.paid;
    try {
      const res = await fetch(`/api/admin/lixi/${campaignId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle_claim_paid",
          claimId: claim.id,
          paid: nextPaid,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Không thể cập nhật trạng thái chuyển khoản.", "error");
        return;
      }

      setCampaigns((prev) =>
        prev.map((camp) => {
          if (camp.id !== campaignId) return camp;
          const updatedClaims = camp.claims.map((cl) =>
            cl.id === claim.id
              ? { ...cl, paid: nextPaid, paidAt: data.paidAt }
              : cl
          );
          return {
            ...camp,
            claims: updatedClaims,
            paidCount: updatedClaims.filter((cl) => cl.paid).length,
          };
        })
      );

      if (qrClaim && qrClaim.claim.id === claim.id) {
        setQrClaim({
          ...qrClaim,
          claim: { ...qrClaim.claim, paid: nextPaid, paidAt: data.paidAt },
        });
      }

      showToast(
        nextPaid
          ? `Đã đánh dấu chuyển lộc cho ${claim.recipientName}!`
          : "Đã chuyển về trạng thái chờ chuyển khoản.",
        "success"
      );
    } catch {
      showToast("Lỗi kết nối.", "error");
    }
  };

  const handleDeleteCampaign = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/lixi/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        showToast("Không thể xoá đợt lì xì.", "error");
        return;
      }
      setCampaigns((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      setDeleteTarget(null);
      showToast("Đã xoá đợt lì xì.", "success");
      router.refresh();
    } catch {
      showToast("Lỗi kết nối.", "error");
    } finally {
      setDeleting(false);
    }
  };

  const updateTierRow = (
    idx: number,
    field: keyof LixiTierConfig,
    value: string | number
  ) => {
    setTiers((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: value } : row))
    );
  };

  return (
    <>
      <div className="flex flex-wrap gap-3 justify-between items-center">
        <div>
          <h1 className="m-0 font-display font-bold text-[28px] leading-[1.2] tracking-[-0.01em]">
            Lì xì đầu năm 🧧
          </h1>
          <p className="m-0 mt-1 text-[14px]" style={{ color: "var(--mut)" }}>
            Tạo link phát lộc trên{" "}
            <code className="font-mono-code text-[12px]">me.nhuthangluu.id.vn/lixi/...</code>{" "}
            · Bạn bè bóc bao, điền STK và quét VietQR chuyển 1 chạm.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="min-h-[40px] px-3.5 rounded-[10px] text-[13px] font-semibold cursor-pointer"
            style={{
              background: "var(--surf)",
              color: "var(--ink)",
              border: "1px solid var(--line)",
            }}
          >
            {refreshing ? "Đang tải..." : "Làm mới dữ liệu ↻"}
          </button>
          <div className="hidden md:block">
            <ThemeToggle />
          </div>
        </div>
      </div>

      {/* Create Campaign Form */}
      <div
        className="rounded-[14px] p-6"
        style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
      >
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="m-0 font-display font-bold text-[18px]">
              Tạo đợt lì xì mới
            </h2>
            <span
              className="font-mono-code text-[12px] px-2.5 py-1 rounded-full font-semibold"
              style={{ background: "#FCEAE6", color: "#B91C2E" }}
            >
              {previewSummary.slots} bao · Tổng quỹ {formatVnd(previewSummary.budget)}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="md:col-span-2 flex flex-col gap-1.5">
              <label className="text-[14px] font-semibold">
                Tiêu đề đợt lì xì *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="VD: Lì xì khai xuân hội bạn thân 2027"
                required
                className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
                style={{
                  border: "1px solid var(--line)",
                  background: "var(--bg)",
                  color: "var(--ink)",
                }}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[14px] font-semibold">
                Mã link (tuỳ chọn)
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="VD: hoi-ban-than (trống = tự tạo)"
                className="h-[44px] px-3.5 rounded-[10px] text-[14px] font-mono-code w-full"
                style={{
                  border: "1px solid var(--line)",
                  background: "var(--bg)",
                  color: "var(--ink)",
                }}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[14px] font-semibold">
              Lời chúc của chủ xị trên phong bao
            </label>
            <textarea
              rows={2}
              value={hostMessage}
              onChange={(e) => setHostMessage(e.target.value)}
              placeholder="Lời nhắn gửi bạn bè khi mở link..."
              className="p-3 rounded-[10px] text-[14px] w-full resize-y"
              style={{
                border: "1px solid var(--line)",
                background: "var(--bg)",
                color: "var(--ink)",
              }}
            />
          </div>

          {/* Draw Mode Selector */}
          <div className="flex flex-col gap-2">
            <span className="text-[14px] font-semibold">Kiểu chia lộc</span>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(
                [
                  {
                    value: "random",
                    title: "🎲 Nhân phẩm ngẫu nhiên",
                    desc: "Nhập tổng quỹ & số bao, hệ thống tự chia ngẫu nhiên hấp dẫn.",
                  },
                  {
                    value: "tiered",
                    title: "🎯 Cơ cấu giải Jackpot",
                    desc: "Tự set số lượng từng mệnh giá (có thể gài giải Đặc biệt & quẻ 0đ).",
                  },
                  {
                    value: "fixed",
                    title: "⚖️ Chia đều đồng giá",
                    desc: "Ai bóc cũng nhận số tiền bằng nhau, công bằng vui vẻ.",
                  },
                ] as const
              ).map((opt) => {
                const active = mode === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setMode(opt.value)}
                    className="text-left p-3.5 rounded-[12px] cursor-pointer transition-all"
                    style={{
                      background: active ? "var(--soft)" : "var(--bg)",
                      border: active
                        ? "1.5px solid #C81E32"
                        : "1px solid var(--line)",
                      color: "var(--ink)",
                    }}
                  >
                    <div className="font-semibold text-[14px]">{opt.title}</div>
                    <div
                      className="text-[12px] mt-1 leading-relaxed"
                      style={{ color: "var(--mut)" }}
                    >
                      {opt.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mode-specific inputs */}
          {mode === "random" && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[13px] font-semibold">Số người nhận (bao)</label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={totalSlots}
                  onChange={(e) => setTotalSlots(Number(e.target.value))}
                  className="h-[42px] px-3 rounded-[10px] text-[14px]"
                  style={{
                    border: "1px solid var(--line)",
                    background: "var(--bg)",
                    color: "var(--ink)",
                  }}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[13px] font-semibold">Tổng quỹ (VNĐ)</label>
                <input
                  type="number"
                  step={1000}
                  min={1000}
                  value={totalBudget}
                  onChange={(e) => setTotalBudget(Number(e.target.value))}
                  className="h-[42px] px-3 rounded-[10px] text-[14px]"
                  style={{
                    border: "1px solid var(--line)",
                    background: "var(--bg)",
                    color: "var(--ink)",
                  }}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[13px] font-semibold">Tối thiểu / bao</label>
                <input
                  type="number"
                  step={1000}
                  min={1000}
                  value={minAmount}
                  onChange={(e) => setMinAmount(Number(e.target.value))}
                  className="h-[42px] px-3 rounded-[10px] text-[14px]"
                  style={{
                    border: "1px solid var(--line)",
                    background: "var(--bg)",
                    color: "var(--ink)",
                  }}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[13px] font-semibold">Tối đa / bao</label>
                <input
                  type="number"
                  step={1000}
                  min={1000}
                  value={maxAmount}
                  onChange={(e) => setMaxAmount(Number(e.target.value))}
                  className="h-[42px] px-3 rounded-[10px] text-[14px]"
                  style={{
                    border: "1px solid var(--line)",
                    background: "var(--bg)",
                    color: "var(--ink)",
                  }}
                />
              </div>
            </div>
          )}

          {mode === "fixed" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[13px] font-semibold">Số người nhận (bao)</label>
                <input
                  type="number"
                  min={1}
                  max={200}
                  value={totalSlots}
                  onChange={(e) => setTotalSlots(Number(e.target.value))}
                  className="h-[42px] px-3 rounded-[10px] text-[14px]"
                  style={{
                    border: "1px solid var(--line)",
                    background: "var(--bg)",
                    color: "var(--ink)",
                  }}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[13px] font-semibold">Mệnh giá mỗi bao (VNĐ)</label>
                <input
                  type="number"
                  step={1000}
                  min={0}
                  value={fixedAmount}
                  onChange={(e) => setFixedAmount(Number(e.target.value))}
                  className="h-[42px] px-3 rounded-[10px] text-[14px]"
                  style={{
                    border: "1px solid var(--line)",
                    background: "var(--bg)",
                    color: "var(--ink)",
                  }}
                />
              </div>
            </div>
          )}

          {mode === "tiered" && (
            <div
              className="rounded-[12px] p-3.5 flex flex-col gap-2.5"
              style={{ background: "var(--bg)", border: "1px solid var(--line)" }}
            >
              {tiers.map((tier, idx) => (
                <div key={idx} className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    value={tier.label}
                    onChange={(e) => updateTierRow(idx, "label", e.target.value)}
                    placeholder="Tên hạng giải"
                    className="h-[38px] px-3 rounded-[8px] text-[13px] flex-[2_1_160px]"
                    style={{
                      border: "1px solid var(--line)",
                      background: "var(--surf)",
                      color: "var(--ink)",
                    }}
                  />
                  <input
                    type="number"
                    step={1000}
                    min={0}
                    value={tier.amount}
                    onChange={(e) =>
                      updateTierRow(idx, "amount", Number(e.target.value))
                    }
                    placeholder="Số tiền VNĐ"
                    className="h-[38px] px-3 rounded-[8px] text-[13px] flex-[1_1_120px]"
                    style={{
                      border: "1px solid var(--line)",
                      background: "var(--surf)",
                      color: "var(--ink)",
                    }}
                  />
                  <div className="flex items-center gap-1.5">
                    <span className="text-[12px]" style={{ color: "var(--mut)" }}>
                      ×
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={200}
                      value={tier.count}
                      onChange={(e) =>
                        updateTierRow(idx, "count", Number(e.target.value))
                      }
                      className="h-[38px] w-[72px] px-2.5 rounded-[8px] text-[13px]"
                      style={{
                        border: "1px solid var(--line)",
                        background: "var(--surf)",
                        color: "var(--ink)",
                      }}
                    />
                    <span className="text-[12px]" style={{ color: "var(--mut)" }}>
                      bao
                    </span>
                  </div>
                  {tiers.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setTiers((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="h-[38px] px-2.5 rounded-[8px] text-[12px] cursor-pointer"
                      style={{ color: "#DC2626" }}
                    >
                      Xoá
                    </button>
                  )}
                </div>
              ))}
              <div>
                <button
                  type="button"
                  onClick={() =>
                    setTiers((prev) => [
                      ...prev,
                      { label: "Lộc Đầu Xuân", amount: 10_000, count: 2 },
                    ])
                  }
                  className="px-3 py-1.5 rounded-[8px] text-[13px] font-semibold cursor-pointer"
                  style={{
                    background: "var(--surf)",
                    border: "1px solid var(--line)",
                    color: "var(--ink)",
                  }}
                >
                  + Thêm hạng giải
                </button>
              </div>
            </div>
          )}

          <div className="text-[13px]" style={{ color: "var(--mut)" }}>
            💡 {previewSummary.note}
          </div>

          {/* Optional Security / Schedule settings */}
          <div>
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="text-[13px] font-semibold cursor-pointer underline"
              style={{ color: "var(--acc)" }}
            >
              {showAdvanced
                ? "Ẩn tuỳ chọn bảo vệ PIN & hẹn giờ ▲"
                : "Tuỳ chọn nâng cao: Mã PIN chống người lạ, hẹn giờ Giao Thừa, ẩn/hiện tiền ▼"}
            </button>

            {showAdvanced && (
              <div
                className="mt-3 p-4 rounded-[12px] grid grid-cols-1 md:grid-cols-3 gap-3.5"
                style={{ background: "var(--bg)", border: "1px solid var(--line)" }}
              >
                <div className="flex flex-col gap-1">
                  <label className="text-[13px] font-semibold">
                    Mã PIN / Đáp án câu đố (tuỳ chọn)
                  </label>
                  <input
                    type="text"
                    value={accessPin}
                    onChange={(e) => setAccessPin(e.target.value)}
                    placeholder="Để trống nếu ai có link cũng bóc được"
                    className="h-[40px] px-3 rounded-[8px] text-[13px]"
                    style={{
                      border: "1px solid var(--line)",
                      background: "var(--surf)",
                      color: "var(--ink)",
                    }}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[13px] font-semibold">
                    Gợi ý mật khẩu (hiển thị trên bao)
                  </label>
                  <input
                    type="text"
                    value={pinHint}
                    onChange={(e) => setPinHint(e.target.value)}
                    placeholder="VD: Ngày sinh của Thắng là số mấy?"
                    className="h-[40px] px-3 rounded-[8px] text-[13px]"
                    style={{
                      border: "1px solid var(--line)",
                      background: "var(--surf)",
                      color: "var(--ink)",
                    }}
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[13px] font-semibold">
                    Hẹn giờ mở bao (tuỳ chọn)
                  </label>
                  <input
                    type="datetime-local"
                    value={startsAtLocal}
                    onChange={(e) => setStartsAtLocal(e.target.value)}
                    className="h-[40px] px-3 rounded-[8px] text-[13px]"
                    style={{
                      border: "1px solid var(--line)",
                      background: "var(--surf)",
                      color: "var(--ink)",
                    }}
                  />
                </div>

                <label className="md:col-span-3 inline-flex items-center gap-2 text-[13px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={showLeaderboardAmounts}
                    onChange={(e) => setShowLeaderboardAmounts(e.target.checked)}
                    className="w-4 h-4"
                  />
                  <span>
                    Công khai số tiền trúng của mọi người trên <b>Bảng Lộc Đầu Năm</b>{" "}
                    (số tài khoản ngân hàng luôn được bảo mật tuyệt đối, chỉ mình Admin thấy)
                  </span>
                </label>
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={creating}
              className="min-h-[44px] px-6 rounded-[10px] text-[14px] font-semibold cursor-pointer disabled:opacity-60"
              style={{
                background: "#C81E32",
                color: "#FFFDF7",
              }}
            >
              {creating ? "Đang niêm phong bao lì xì..." : "Tạo đợt lì xì & lấy link 🧧"}
            </button>
          </div>
        </form>
      </div>

      {/* Existing Campaigns List */}
      <div className="flex flex-col gap-4">
        <h2 className="m-0 font-display font-bold text-[19px]">
          Các đợt lì xì đã tạo ({campaigns.length})
        </h2>

        {campaigns.length === 0 ? (
          <div
            className="rounded-[14px] p-8 text-center text-[14px]"
            style={{
              background: "var(--surf)",
              border: "1px solid var(--line)",
              color: "var(--mut)",
            }}
          >
            Chưa có đợt lì xì nào. Tạo một đợt ở khung phía trên để lấy link gửi bạn bè nha!
          </div>
        ) : (
          campaigns.map((camp) => {
            const shareUrl = getShareUrl(camp.code);
            const isExpanded = expandedId === camp.id;
            const remaining =
              camp.remainingEnvelopes?.length ??
              Math.max(0, camp.totalSlots - camp.claimedCount);
            const effectiveStatus =
              remaining === 0 ? "closed" : camp.status;

            return (
              <div
                key={camp.id}
                className="rounded-[14px] overflow-hidden"
                style={{
                  background: "var(--surf)",
                  border: "1px solid var(--line)",
                }}
              >
                {/* Campaign Card Header */}
                <div className="p-5 flex flex-col gap-3.5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex flex-col gap-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="font-mono-code text-[11px] px-2.5 py-0.5 rounded-full font-semibold"
                          style={
                            effectiveStatus === "active"
                              ? { background: "#DCFCE7", color: "#166534" }
                              : effectiveStatus === "paused"
                                ? { background: "#FEF3C7", color: "#92400E" }
                                : { background: "var(--soft)", color: "var(--mut)" }
                          }
                        >
                          {effectiveStatus === "active"
                            ? "● Đang mở lộc"
                            : effectiveStatus === "paused"
                              ? "⏸ Tạm dừng"
                              : "✓ Đã phát hết"}
                        </span>
                        <span
                          className="font-mono-code text-[11px] px-2 py-0.5 rounded-[6px]"
                          style={{ background: "var(--soft)", color: "var(--ink)" }}
                        >
                          {camp.mode === "random"
                            ? "🎲 Ngẫu nhiên"
                            : camp.mode === "tiered"
                              ? "🎯 Jackpot"
                              : "⚖️ Đồng giá"}
                        </span>
                        {camp.accessPin ? (
                          <span
                            className="font-mono-code text-[11px] px-2 py-0.5 rounded-[6px]"
                            style={{ background: "#FEF3C7", color: "#92400E" }}
                          >
                            🔒 PIN: {camp.accessPin}
                          </span>
                        ) : null}
                      </div>

                      <h3 className="m-0 font-display font-bold text-[19px]">
                        {camp.title}
                      </h3>

                      <div
                        className="text-[13px] flex flex-wrap items-center gap-x-3 gap-y-1"
                        style={{ color: "var(--mut)" }}
                      >
                        <span>
                          Đã bóc:{" "}
                          <b style={{ color: "var(--ink)" }}>
                            {camp.claimedCount}/{camp.totalSlots} bao
                          </b>{" "}
                          (còn {remaining})
                        </span>
                        <span>·</span>
                        <span>
                          Đã phát:{" "}
                          <b style={{ color: "#C81E32" }}>
                            {formatVnd(camp.claimedAmount)}
                          </b>{" "}
                          / {formatVnd(camp.totalBudget)}
                        </span>
                        <span>·</span>
                        <span>
                          Đã chuyển khoản:{" "}
                          <b style={{ color: "var(--ok)" }}>
                            {camp.paidCount}/{camp.claimedCount}
                          </b>
                        </span>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopyText(shareUrl, "link lì xì")}
                        className="min-h-[38px] px-3.5 rounded-[9px] text-[13px] font-semibold cursor-pointer"
                        style={{
                          background: "#C81E32",
                          color: "#FFFDF7",
                        }}
                      >
                        Copy link gửi bạn bè 📋
                      </button>

                      <Link
                        href={`/lixi/${camp.code}`}
                        target="_blank"
                        className="min-h-[38px] px-3 rounded-[9px] text-[13px] font-semibold inline-flex items-center no-underline hover:no-underline"
                        style={{
                          background: "var(--soft)",
                          color: "var(--ink)",
                        }}
                      >
                        Mở trang ↗
                      </Link>

                      {remaining > 0 && (
                        <button
                          type="button"
                          onClick={() => handleToggleCampaignStatus(camp)}
                          className="min-h-[38px] px-3 rounded-[9px] text-[13px] font-semibold cursor-pointer"
                          style={{
                            background: "var(--bg)",
                            border: "1px solid var(--line)",
                            color: "var(--ink)",
                          }}
                        >
                          {camp.status === "paused" ? "Mở lại" : "Tạm dừng"}
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleToggleLeaderboardAmounts(camp)}
                        className="min-h-[38px] px-3 rounded-[9px] text-[12px] cursor-pointer"
                        style={{
                          background: "var(--bg)",
                          border: "1px solid var(--line)",
                          color: "var(--mut)",
                        }}
                        title="Ẩn hoặc hiện số tiền trên Bảng Lộc công khai"
                      >
                        {camp.showLeaderboardAmounts ? "Tiền: Công khai" : "Tiền: Đang ẩn"}
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteTarget(camp)}
                        className="min-h-[38px] px-2.5 rounded-[9px] text-[12px] cursor-pointer"
                        style={{ color: "#DC2626" }}
                      >
                        Xoá
                      </button>
                    </div>
                  </div>

                  {/* Link preview bar */}
                  <div
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-[9px] text-[12px] font-mono-code"
                    style={{ background: "var(--bg)", color: "var(--mut)" }}
                  >
                    <span className="truncate">{shareUrl}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : camp.id)
                      }
                      className="font-sans font-semibold text-[13px] cursor-pointer"
                      style={{ color: "var(--acc)" }}
                    >
                      {isExpanded
                        ? "Thu gọn danh sách ▲"
                        : `Xem ${camp.claims.length} người đã bóc ▼`}
                    </button>
                  </div>
                </div>

                {/* Expanded Winners & Bank Payout Table */}
                {isExpanded && (
                  <div
                    className="px-5 pb-5 pt-3 flex flex-col gap-3"
                    style={{ borderTop: "1px solid var(--line)" }}
                  >
                    {camp.claims.length === 0 ? (
                      <div
                        className="py-4 text-center text-[13px]"
                        style={{ color: "var(--mut)" }}
                      >
                        Chưa có ai bóc phong bao nào. Gửi link cho bạn bè mở hàng nha!
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-[13px]">
                          <thead>
                            <tr style={{ borderBottom: "1px solid var(--line)", color: "var(--mut)" }}>
                              <th className="py-2.5 pr-3 font-semibold">Người nhận</th>
                              <th className="py-2.5 px-3 font-semibold">Lộc trúng</th>
                              <th className="py-2.5 px-3 font-semibold">Tài khoản nhận lộc</th>
                              <th className="py-2.5 px-3 font-semibold">Lời chúc gửi Thắng</th>
                              <th className="py-2.5 pl-3 text-right font-semibold">Chuyển lộc</th>
                            </tr>
                          </thead>
                          <tbody>
                            {camp.claims.map((cl) => {
                              const hasBank = Boolean(
                                cl.bankAccount && cl.bankAccount.trim()
                              );
                              return (
                                <tr
                                  key={cl.id}
                                  style={{ borderBottom: "1px solid var(--line)" }}
                                >
                                  <td className="py-3 pr-3 align-top">
                                    <div className="font-semibold text-[14px]">
                                      {cl.recipientName}{" "}
                                      <span
                                        lang="zh"
                                        className="inline-block text-[11px] px-1.5 py-0.5 rounded bg-[#FCEAE6] text-[#B91C2E] ml-1"
                                      >
                                        {cl.seal}
                                      </span>
                                    </div>
                                    <div
                                      className="text-[11px] font-mono-code mt-0.5"
                                      style={{ color: "var(--mut)" }}
                                    >
                                      {formatDateTime(cl.createdAt)}
                                    </div>
                                  </td>

                                  <td className="py-3 px-3 align-top">
                                    <div
                                      className="font-mono-code font-bold text-[14px]"
                                      style={{ color: "#C81E32" }}
                                    >
                                      {cl.amount > 0 ? formatVnd(cl.amount) : "Quẻ chúc 0đ"}
                                    </div>
                                    {cl.tierLabel ? (
                                      <div
                                        className="text-[11px]"
                                        style={{ color: "var(--mut)" }}
                                      >
                                        {cl.tierLabel}
                                      </div>
                                    ) : null}
                                  </td>

                                  <td className="py-3 px-3 align-top">
                                    {cl.amount <= 0 ? (
                                      <span style={{ color: "var(--mut)" }}>
                                        Không cần CK
                                      </span>
                                    ) : hasBank ? (
                                      <div className="flex flex-col gap-0.5">
                                        <span className="font-semibold">
                                          {cl.bankName || cl.bankCode} ·{" "}
                                          <button
                                            type="button"
                                            onClick={() =>
                                              handleCopyText(
                                                cl.bankAccount || "",
                                                `STK của ${cl.recipientName}`
                                              )
                                            }
                                            className="font-mono-code underline cursor-pointer"
                                            style={{ color: "var(--acc)" }}
                                            title="Bấm để copy STK"
                                          >
                                            {cl.bankAccount}
                                          </button>
                                        </span>
                                        {cl.accountHolder ? (
                                          <span
                                            className="text-[11px] font-mono-code"
                                            style={{ color: "var(--mut)" }}
                                          >
                                            {cl.accountHolder}
                                          </span>
                                        ) : null}
                                      </div>
                                    ) : (
                                      <span
                                        className="text-[12px] italic"
                                        style={{ color: "var(--mut)" }}
                                      >
                                        Đang chờ bạn điền STK…
                                      </span>
                                    )}
                                  </td>

                                  <td className="py-3 px-3 align-top max-w-[240px]">
                                    {cl.wishMessage ? (
                                      <span className="leading-relaxed">
                                        “{cl.wishMessage}”
                                      </span>
                                    ) : (
                                      <span style={{ color: "var(--mut)" }}>—</span>
                                    )}
                                  </td>

                                  <td className="py-3 pl-3 align-top text-right">
                                    <div className="inline-flex flex-wrap justify-end items-center gap-1.5">
                                      {cl.amount > 0 && hasBank && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setQrClaim({
                                              campaignTitle: camp.title,
                                              claim: cl,
                                            })
                                          }
                                          className="px-2.5 py-1.5 rounded-[8px] text-[12px] font-semibold cursor-pointer"
                                          style={{
                                            background: "#FCEAE6",
                                            color: "#B91C2E",
                                          }}
                                        >
                                          Mã VietQR
                                        </button>
                                      )}

                                      {cl.amount > 0 && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleToggleClaimPaid(camp.id, cl)
                                          }
                                          className="px-2.5 py-1.5 rounded-[8px] text-[12px] font-semibold cursor-pointer"
                                          style={
                                            cl.paid
                                              ? {
                                                  background: "#DCFCE7",
                                                  color: "#166534",
                                                }
                                              : {
                                                  background: "var(--bg)",
                                                  border: "1px solid var(--line)",
                                                  color: "var(--ink)",
                                                }
                                          }
                                        >
                                          {cl.paid ? "✓ Đã chuyển" : "Đánh dấu đã CK"}
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* 1-Scan VietQR Payment Modal */}
      {qrClaim && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setQrClaim(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[400px] rounded-[18px] p-6 flex flex-col items-center gap-4 shadow-2xl"
            style={{
              background: "var(--surf)",
              color: "var(--ink)",
              border: "1px solid var(--line)",
            }}
          >
            <div className="text-center">
              <span
                className="font-mono-code text-[11px] uppercase tracking-wider"
                style={{ color: "#C81E32" }}
              >
                Chuyển lộc đầu năm
              </span>
              <h3 className="m-0 mt-1 font-display font-bold text-[20px]">
                {qrClaim.claim.recipientName} · {formatVnd(qrClaim.claim.amount)}
              </h3>
            </div>

            {(() => {
              const bank = VIETQR_BANKS.find(
                (b) => b.code === qrClaim.claim.bankCode
              );
              const qrUrl = buildVietQrUrl({
                bankCode: qrClaim.claim.bankCode || "",
                accountNo: qrClaim.claim.bankAccount || "",
                accountHolder: qrClaim.claim.accountHolder || "",
                amount: qrClaim.claim.amount,
                memo: `Li xi dau nam tu Nhu Thang`,
              });

              if (qrUrl) {
                return (
                  <div className="bg-white p-3 rounded-[14px] border border-[#E5E7EB]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={qrUrl}
                      alt="VietQR chuyển khoản lì xì"
                      className="w-[260px] h-auto rounded-[8px] block"
                    />
                  </div>
                );
              }

              return (
                <div
                  className="w-full rounded-[12px] p-4 text-center text-[14px]"
                  style={{ background: "var(--bg)", border: "1px solid var(--line)" }}
                >
                  <div className="font-semibold">
                    {bank?.name || qrClaim.claim.bankName || qrClaim.claim.bankCode}
                  </div>
                  <div className="font-mono-code text-[18px] font-bold mt-1 text-[#C81E32]">
                    {qrClaim.claim.bankAccount}
                  </div>
                  {qrClaim.claim.accountHolder ? (
                    <div className="text-[12px] mt-1" style={{ color: "var(--mut)" }}>
                      Chủ ví: {qrClaim.claim.accountHolder}
                    </div>
                  ) : null}
                  <div className="text-[12px] mt-2" style={{ color: "var(--mut)" }}>
                    (Ví điện tử không dùng chuẩn QR NAPAS — copy SĐT để chuyển trên MoMo nha!)
                  </div>
                </div>
              );
            })()}

            <div
              className="w-full rounded-[10px] px-3.5 py-2.5 text-[13px] flex flex-col gap-1"
              style={{ background: "var(--bg)" }}
            >
              <div className="flex justify-between">
                <span style={{ color: "var(--mut)" }}>Ngân hàng:</span>
                <b>{qrClaim.claim.bankName || qrClaim.claim.bankCode}</b>
              </div>
              <div className="flex justify-between">
                <span style={{ color: "var(--mut)" }}>Số tài khoản:</span>
                <button
                  type="button"
                  onClick={() =>
                    handleCopyText(qrClaim.claim.bankAccount || "", "số tài khoản")
                  }
                  className="font-mono-code font-bold underline cursor-pointer"
                  style={{ color: "var(--acc)" }}
                >
                  {qrClaim.claim.bankAccount} 📋
                </button>
              </div>
              {qrClaim.claim.accountHolder ? (
                <div className="flex justify-between">
                  <span style={{ color: "var(--mut)" }}>Chủ TK:</span>
                  <b className="font-mono-code">{qrClaim.claim.accountHolder}</b>
                </div>
              ) : null}
            </div>

            <div className="w-full flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() =>
                  handleToggleClaimPaid(qrClaim.claim.campaignId, qrClaim.claim)
                }
                className="flex-1 min-h-[42px] rounded-[10px] text-[14px] font-semibold cursor-pointer"
                style={
                  qrClaim.claim.paid
                    ? { background: "#DCFCE7", color: "#166534" }
                    : { background: "#C81E32", color: "#FFFDF7" }
                }
              >
                {qrClaim.claim.paid
                  ? "✓ Đã chuyển lộc xong"
                  : "✓ Xác nhận đã chuyển khoản"}
              </button>
              <button
                type="button"
                onClick={() => setQrClaim(null)}
                className="min-h-[42px] px-4 rounded-[10px] text-[14px] font-semibold cursor-pointer"
                style={{
                  background: "var(--bg)",
                  color: "var(--ink)",
                  border: "1px solid var(--line)",
                }}
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Xoá đợt lì xì này?"
        message={
          deleteTarget
            ? `Toàn bộ phong bao và danh sách ${deleteTarget.claimedCount} người đã nhận của đợt "${deleteTarget.title}" sẽ bị xoá vĩnh viễn.`
            : ""
        }
        loading={deleting}
        onConfirm={handleDeleteCampaign}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
