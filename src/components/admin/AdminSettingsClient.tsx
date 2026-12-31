"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { SiteSettings } from "@/types/portfolio";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { useToast } from "@/components/shared/ToastProvider";

export function AdminSettingsClient({ initialSettings }: { initialSettings: SiteSettings }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [form, setForm] = useState(initialSettings);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Không thể lưu cài đặt.", "error");
        return;
      }
      showToast("Đã lưu cài đặt.", "success");
      router.refresh();
    } catch {
      showToast("Lỗi kết nối.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-5">
      <div className="flex flex-wrap gap-3 justify-between items-center">
        <h1 className="m-0 font-display font-bold text-[28px] leading-[1.2] tracking-[-0.01em]">
          Cài đặt
        </h1>
        <div className="hidden md:block">
          <ThemeToggle />
        </div>
      </div>

      {/* Profile Settings */}
      <div
        className="rounded-[14px] p-6"
        style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
      >
        <div className="flex flex-col gap-3.5">
          <h2 className="m-0 font-display font-bold text-[17px] leading-[1.3]">Hồ sơ</h2>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="sn" className="text-[14px] font-semibold">
              Tên hiển thị
            </label>
            <input
              id="sn"
              type="text"
              value={form.displayName}
              onChange={(e) => setForm({ ...form, displayName: e.target.value })}
              className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
              style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="sj" className="text-[14px] font-semibold">
              Chức danh
            </label>
            <input
              id="sj"
              type="text"
              value={form.roleTitle}
              onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
              className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
              style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="se" className="text-[14px] font-semibold">
              Email
            </label>
            <input
              id="se"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="ban@example.com"
              className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
              style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="sgh" className="text-[14px] font-semibold">
                GitHub URL
              </label>
              <input
                id="sgh"
                type="text"
                value={form.githubUrl}
                onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
                className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
                style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="sli" className="text-[14px] font-semibold">
                LinkedIn URL
              </label>
              <input
                id="sli"
                type="text"
                value={form.linkedinUrl}
                onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
                style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="stitle" className="text-[14px] font-semibold">
              Tiêu đề Website (SEO)
            </label>
            <input
              id="stitle"
              type="text"
              value={form.siteTitle}
              onChange={(e) => setForm({ ...form, siteTitle: e.target.value })}
              className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
              style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="sdesc" className="text-[14px] font-semibold">
              Mô tả Website (SEO)
            </label>
            <input
              id="sdesc"
              type="text"
              value={form.siteDescription}
              onChange={(e) => setForm({ ...form, siteDescription: e.target.value })}
              className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
              style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
            />
          </div>
        </div>
      </div>

      {/* Appearance & Privacy */}
      <div
        className="rounded-[14px] p-6"
        style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
      >
        <div className="flex flex-col gap-1">
          <h2 className="m-0 pb-2 font-display font-bold text-[17px] leading-[1.3]">
            Giao diện và riêng tư
          </h2>
          <label className="flex gap-3 items-center min-h-[44px] cursor-pointer">
            <input
              type="checkbox"
              checked={form.allowThemeToggle}
              onChange={(e) => setForm({ ...form, allowThemeToggle: e.target.checked })}
              className="w-5 h-5"
            />
            Cho người xem chuyển sáng / tối
          </label>
          <label className="flex gap-3 items-center min-h-[44px] cursor-pointer">
            <input
              type="checkbox"
              checked={form.defaultThoughtPrivate}
              onChange={(e) => setForm({ ...form, defaultThoughtPrivate: e.target.checked })}
              className="w-5 h-5"
            />
            Note mới mặc định để riêng tư
          </label>
          <label className="flex gap-3 items-center min-h-[44px] cursor-pointer">
            <input
              type="checkbox"
              checked={form.moderateComments}
              onChange={(e) => setForm({ ...form, moderateComments: e.target.checked })}
              className="w-5 h-5"
            />
            Duyệt bình luận trước khi hiện
          </label>
          <label className="flex gap-3 items-center min-h-[44px] cursor-pointer">
            <input
              type="checkbox"
              checked={form.allowCvDownload}
              onChange={(e) => setForm({ ...form, allowCvDownload: e.target.checked })}
              className="w-5 h-5"
            />
            Cho phép tải CV
          </label>
          <label className="flex gap-3 items-center min-h-[44px] cursor-pointer">
            <input
              type="checkbox"
              checked={form.showGallery !== false}
              onChange={(e) => setForm({ ...form, showGallery: e.target.checked })}
              className="w-5 h-5"
            />
            Hiển thị mục Ảnh (Thư viện ảnh)
          </label>
          <label className="flex gap-3 items-center min-h-[44px] cursor-pointer">
            <input
              type="checkbox"
              checked={form.showMusic !== false}
              onChange={(e) => setForm({ ...form, showMusic: e.target.checked })}
              className="w-5 h-5"
            />
            Hiển thị mục Nhạc (Đang nghe gì)
          </label>
        </div>
      </div>

      {/* Seasonal Tet Theme */}
      <div
        className="rounded-[14px] p-6"
        style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
      >
        <div className="flex flex-col gap-3">
          <div>
            <h2 className="m-0 font-display font-bold text-[17px] leading-[1.3]">
              Giao diện Tết (Không khí Xuân)
            </h2>
            <p className="m-0 mt-1 text-[13px]" style={{ color: "var(--mut)" }}>
              Bật tông giấy xuân ấm, nhành đào/mai vẽ tay, ấn triện chữ Hán và phong bao lì xì đầu năm.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            {(
              [
                {
                  value: "off",
                  title: "Tắt (Mặc định)",
                  desc: "Giao diện tiêu chuẩn quanh năm",
                },
                {
                  value: "me",
                  title: "Chỉ Góc riêng (me.)",
                  desc: "Đậm chất Tết ở me. — giữ Portfolio nghiêm túc",
                },
                {
                  value: "all",
                  title: "Bật cả 2 trang",
                  desc: "Tết ở me. + điểm sắc xuân nhẹ bên Portfolio",
                },
              ] as const
            ).map((opt) => {
              const active = (form.tetMode || "off") === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setForm({ ...form, tetMode: opt.value })}
                  className="text-left rounded-[12px] p-3.5 cursor-pointer transition-all flex flex-col gap-1"
                  style={{
                    background: active ? "var(--soft)" : "var(--bg)",
                    border: `1.5px solid ${active ? "var(--acc)" : "var(--line)"}`,
                    color: "var(--ink)",
                  }}
                >
                  <span className="text-[14px] font-semibold flex items-center justify-between gap-2">
                    <span>{opt.title}</span>
                    {active && (
                      <span
                        className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ background: "var(--acc)" }}
                      />
                    )}
                  </span>
                  <span className="text-[12px] leading-[1.45]" style={{ color: "var(--mut)" }}>
                    {opt.desc}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold cursor-pointer disabled:opacity-60"
          style={{
            background: "var(--acc)",
            color: "var(--on)",
            border: "1px solid var(--acc)",
          }}
        >
          {saving ? "Đang lưu..." : "Lưu thay đổi"}
        </button>
      </div>
    </form>
  );
}
