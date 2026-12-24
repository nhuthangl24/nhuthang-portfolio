"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/shared/ToastProvider";

export function DashboardQuickNote() {
  const router = useRouter();
  const { showToast } = useToast();
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/thoughts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: content.trim(),
          mood: "yen",
          colorVariant: "yellow",
          status: "draft",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Không thể lưu note.", "error");
        return;
      }
      setContent("");
      showToast("Đã lưu note riêng tư.", "success");
      router.refresh();
    } catch {
      showToast("Lỗi kết nối.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="rounded-[14px] p-6 flex-[1_1_280px]"
      style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
    >
      <form onSubmit={handleSave} className="flex flex-col gap-3">
        <h2 className="m-0 font-display font-bold text-[17px] leading-[1.3]">
          Viết nhanh một note
        </h2>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="qn" className="text-[14px] font-semibold">
            Đang nghĩ gì?
          </label>
          <textarea
            id="qn"
            rows={5}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Viết ra cho nhẹ lòng…"
            className="px-3.5 py-3 rounded-[10px] text-[15px] leading-[1.7] w-full"
            style={{
              border: "1px solid var(--line)",
              background: "var(--bg)",
              color: "var(--ink)",
            }}
          />
        </div>
        <div>
          <button
            type="submit"
            disabled={saving || !content.trim()}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold cursor-pointer disabled:opacity-60"
            style={{
              background: "var(--acc)",
              color: "var(--on)",
              border: "1px solid var(--acc)",
            }}
          >
            {saving ? "Đang lưu..." : "Lưu riêng tư"}
          </button>
        </div>
      </form>
    </div>
  );
}
