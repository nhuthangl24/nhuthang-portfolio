"use client";

import React from "react";

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = "Xoá",
  cancelLabel = "Huỷ",
  loading = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
    >
      <div
        className="w-full max-w-md rounded-[14px] p-6 flex flex-col gap-4"
        style={{ background: "var(--surf)", border: "1px solid var(--line)", color: "var(--ink)" }}
      >
        <h3 id="confirm-modal-title" className="m-0 font-display font-bold text-[19px]">
          {title}
        </h3>
        <p className="m-0 text-sm leading-relaxed" style={{ color: "var(--mut)" }}>
          {message}
        </p>
        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="min-h-[40px] px-4 rounded-[10px] text-sm font-semibold cursor-pointer"
            style={{
              background: "var(--surf)",
              color: "var(--ink)",
              border: "1px solid var(--line)",
            }}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="min-h-[40px] px-4 rounded-[10px] text-sm font-semibold cursor-pointer bg-red-600 text-white border border-red-600 disabled:opacity-60"
          >
            {loading ? "Đang xử lý..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
