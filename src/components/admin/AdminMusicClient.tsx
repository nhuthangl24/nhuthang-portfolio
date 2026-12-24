"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { MusicTrack } from "@/types/portfolio";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { useToast } from "@/components/shared/ToastProvider";

export function AdminMusicClient({ initialTracks }: { initialTracks: MusicTrack[] }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [tracks, setTracks] = useState(initialTracks);
  const [url, setUrl] = useState("");
  const [title, setTitle] = useState("");
  const [mood, setMood] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MusicTrack | null>(null);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      showToast("Vui lòng nhập link Spotify hoặc YouTube.", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/admin/music", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: url.trim(),
          title: title.trim() || undefined,
          mood: mood.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Không thể thêm bài nhạc.", "error");
        return;
      }
      setTracks((prev) => [data.track, ...prev]);
      setUrl("");
      setTitle("");
      setMood("");
      showToast("Đã thêm vào kho nhạc.", "success");
      router.refresh();
    } catch {
      showToast("Lỗi kết nối.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/admin/music?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        showToast("Không thể xoá bài nhạc.", "error");
        return;
      }
      setTracks((prev) => prev.filter((t) => t.id !== deleteTarget.id));
      setDeleteTarget(null);
      showToast("Đã xoá khỏi kho nhạc.", "success");
      router.refresh();
    } catch {
      showToast("Lỗi kết nối.", "error");
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-3 justify-between items-center">
        <h1 className="m-0 font-display font-bold text-[28px] leading-[1.2] tracking-[-0.01em]">
          Kho nhạc
        </h1>
        <div className="hidden md:block">
          <ThemeToggle />
        </div>
      </div>

      {/* Add by link */}
      <div
        className="rounded-[14px] p-6"
        style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
      >
        <form onSubmit={handleAdd} className="flex flex-col gap-3.5">
          <h2 className="m-0 font-display font-bold text-[17px] leading-[1.3]">
            Thêm bằng link
          </h2>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="al" className="text-[14px] font-semibold">
              Link Spotify hoặc YouTube
            </label>
            <input
              id="al"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Dán link bài hát, album hoặc playlist…"
              required
              className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
              style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="flex flex-col gap-1.5 flex-[1_1_220px]">
              <label htmlFor="an" className="text-[14px] font-semibold">
                Tên hiển thị
              </label>
              <input
                id="an"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Tự lấy theo link nếu để trống"
                className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
                style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
              />
            </div>

            <div className="flex flex-col gap-1.5 flex-[1_1_220px]">
              <label htmlFor="am" className="text-[14px] font-semibold">
                Tâm trạng
              </label>
              <input
                id="am"
                type="text"
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                placeholder="Playlist · Lo-fi, Chill…"
                className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
                style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
              />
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
              {saving ? "Đang thêm..." : "Thêm vào kho"}
            </button>
          </div>
        </form>
      </div>

      {/* Table */}
      <div
        className="rounded-[14px] p-2"
        style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse min-w-[620px]">
            <thead>
              <tr>
                <th className="text-left px-4 py-3 font-mono-code font-semibold text-[12px]" style={{ color: "var(--mut)" }}>
                  TÊN
                </th>
                <th className="text-left px-4 py-3 font-mono-code font-semibold text-[12px]" style={{ color: "var(--mut)" }}>
                  NGUỒN
                </th>
                <th className="text-left px-4 py-3 font-mono-code font-semibold text-[12px]" style={{ color: "var(--mut)" }}>
                  LOẠI
                </th>
                <th className="text-left px-4 py-3 font-mono-code font-semibold text-[12px]" style={{ color: "var(--mut)" }}>
                  THAO TÁC
                </th>
              </tr>
            </thead>
            <tbody>
              {tracks.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-6 text-sm"
                    style={{ borderTop: "1px solid var(--line)", color: "var(--mut)" }}
                  >
                    Chưa có bài nhạc nào.
                  </td>
                </tr>
              ) : (
                tracks.map((track) => (
                  <tr key={track.id}>
                    <td className="px-4 py-3.5 text-[14px]" style={{ borderTop: "1px solid var(--line)" }}>
                      <b>{track.title}</b>
                    </td>
                    <td className="px-4 py-3.5 text-[14px]" style={{ borderTop: "1px solid var(--line)" }}>
                      <span
                        className="font-mono-code text-[12px] px-2.5 py-[5px] rounded-[6px] whitespace-nowrap"
                        style={{ background: "var(--soft)", color: "var(--ink)" }}
                      >
                        {track.source === "spotify" ? "Spotify" : "YouTube"}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[14px]" style={{ borderTop: "1px solid var(--line)" }}>
                      {track.mood}
                    </td>
                    <td className="px-4 py-3.5 text-[14px]" style={{ borderTop: "1px solid var(--line)" }}>
                      <div className="flex gap-3 items-center">
                        <Link href="/music">Xem</Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(track)}
                          className="cursor-pointer bg-transparent border-0 p-0 text-sm text-red-500"
                        >
                          Xoá
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Xoá khỏi kho nhạc?"
        message={`Bạn có chắc muốn xoá “${deleteTarget?.title}”?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
