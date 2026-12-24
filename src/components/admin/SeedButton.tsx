"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/shared/ToastProvider";

export function SeedButton() {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  const handleSeed = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/seed", { method: "POST" });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Không thể khởi tạo dữ liệu.", "error");
        return;
      }
      showToast(data.message || "Đã khởi tạo dữ liệu mẫu.", "success");
      router.refresh();
    } catch {
      showToast("Lỗi kết nối.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleSeed}
      disabled={loading}
      className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-[10px] text-sm font-semibold cursor-pointer disabled:opacity-60"
      style={{
        background: "var(--surf)",
        color: "var(--ink)",
        border: "1px solid var(--line)",
      }}
    >
      {loading ? "Đang tạo..." : "Khởi tạo dữ liệu mẫu"}
    </button>
  );
}
