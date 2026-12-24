"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { MediaItem } from "@/types/portfolio";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { useToast } from "@/components/shared/ToastProvider";

export function AdminMediaClient({ initialMedia }: { initialMedia: MediaItem[] }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [media, setMedia] = useState(initialMedia);
  const [uploading, setUploading] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkCaption, setLinkCaption] = useState("");
  const [addingLink, setAddingLink] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<MediaItem | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingCaption, setEditingCaption] = useState("");

  const handleSaveCaption = async (item: MediaItem) => {
    try {
      const res = await fetch(`/api/admin/media/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caption: editingCaption.trim() }),
      });
      if (!res.ok) {
        showToast("Không thể đổi tên ảnh.", "error");
        return;
      }
      setMedia((prev) =>
        prev.map((m) => (m.id === item.id ? { ...m, caption: editingCaption.trim() } : m))
      );
      setEditingId(null);
      showToast("Đã cập nhật tên ảnh.", "success");
      router.refresh();
    } catch {
      showToast("Lỗi kết nối.", "error");
    }
  };

  const compressImageIfNeeded = async (file: File): Promise<File> => {
    if (!file.type.startsWith("image/") || file.type === "image/svg+xml" || file.type === "image/gif") {
      return file;
    }
    if (file.size <= 620 * 1024) return file;
    try {
      const bitmap = await createImageBitmap(file);
      const maxDim = 1400;
      const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
      const w = Math.max(1, Math.round(bitmap.width * scale));
      const h = Math.max(1, Math.round(bitmap.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) return file;
      ctx.drawImage(bitmap, 0, 0, w, h);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", 0.82)
      );
      if (!blob || blob.size >= file.size) return file;
      return new File([blob], file.name.replace(/\.[^/.]+$/, ".webp"), { type: "image/webp" });
    } catch {
      return file;
    }
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const rawFile of Array.from(files)) {
        const file = await compressImageIfNeeded(rawFile);
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", file.type === "application/pdf" ? "documents" : "blog");
        const res = await fetch("/api/admin/media", { method: "POST", body: fd });
        const data = await res.json();
        if (!res.ok) {
          showToast(data.error || `Lỗi khi tải ${rawFile.name}`, "error");
        } else {
          setMedia((prev) => [data.item, ...prev]);
          showToast(`Đã tải lên ${rawFile.name}`, "success");
        }
      }
      router.refresh();
    } catch {
      showToast("Lỗi kết nối khi tải tệp.", "error");
    } finally {
      setUploading(false);
    }
  };

  const handleAddByLink = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkUrl.trim()) return;
    setAddingLink(true);
    try {
      const res = await fetch("/api/admin/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: linkUrl.trim(),
          caption: linkCaption.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Không thể thêm ảnh.", "error");
        return;
      }
      setMedia((prev) => [data.item, ...prev]);
      setLinkUrl("");
      setLinkCaption("");
      showToast("Đã thêm ảnh vào thư viện.", "success");
      router.refresh();
    } catch {
      showToast("Lỗi kết nối.", "error");
    } finally {
      setAddingLink(false);
    }
  };

  const handleCopyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      showToast("Đã sao chép đường dẫn ảnh.", "success");
    } catch {
      showToast("Không thể sao chép tự động.", "info");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/admin/media/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        showToast("Không thể xoá tệp.", "error");
        return;
      }
      setMedia((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      setDeleteTarget(null);
      showToast("Đã xoá tệp khỏi Storage.", "success");
      router.refresh();
    } catch {
      showToast("Lỗi kết nối.", "error");
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-3 justify-between items-center">
        <h1 className="m-0 font-display font-bold text-[28px] leading-[1.2] tracking-[-0.01em]">
          Thư viện ảnh
        </h1>
        <div className="flex gap-2.5 items-center">
          <label
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold cursor-pointer"
            style={{
              background: "var(--acc)",
              color: "var(--on)",
              border: "1px solid var(--acc)",
            }}
          >
            {uploading ? "Đang tải..." : "Tải lên"}
            <input
              type="file"
              multiple
              accept="image/*,application/pdf"
              className="hidden"
              onChange={(e) => handleUpload(e.target.files)}
            />
          </label>
          <div className="hidden md:block">
            <ThemeToggle />
          </div>
        </div>
      </div>

      <label
        className="block rounded-[14px] p-8 text-center cursor-pointer"
        style={{ border: "2px dashed var(--line)", color: "var(--mut)" }}
      >
        Kéo ảnh, sơ đồ mạng vào đây hoặc nhấn để chọn tệp (Ảnh tự tối ưu khi tải lên)
        <input
          type="file"
          multiple
          accept="image/*,application/pdf"
          className="hidden"
          onChange={(e) => handleUpload(e.target.files)}
        />
      </label>

      <form
        onSubmit={handleAddByLink}
        className="rounded-[14px] p-4 flex flex-wrap gap-3 items-end"
        style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
      >
        <div className="flex flex-col gap-1 flex-[2_1_240px]">
          <label htmlFor="media-url" className="text-[13px] font-semibold">
            Hoặc thêm ảnh bằng link URL
          </label>
          <input
            id="media-url"
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://..."
            required
            className="h-[40px] px-3 rounded-[8px] text-[14px] w-full"
            style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
          />
        </div>
        <div className="flex flex-col gap-1 flex-[1_1_180px]">
          <label htmlFor="media-cap" className="text-[13px] font-semibold">
            Chú thích (tuỳ chọn)
          </label>
          <input
            id="media-cap"
            type="text"
            value={linkCaption}
            onChange={(e) => setLinkCaption(e.target.value)}
            placeholder="Góc bàn trực..."
            className="h-[40px] px-3 rounded-[8px] text-[14px] w-full"
            style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
          />
        </div>
        <button
          type="submit"
          disabled={addingLink}
          className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-[8px] text-[14px] font-semibold cursor-pointer disabled:opacity-60"
          style={{
            background: "var(--soft)",
            color: "var(--ink)",
            border: "1px solid var(--line)",
          }}
        >
          {addingLink ? "Đang thêm..." : "Thêm link"}
        </button>
      </form>

      {media.length === 0 ? (
        <div
          className="rounded-[14px] p-6 text-sm"
          style={{ background: "var(--surf)", border: "1px solid var(--line)", color: "var(--mut)" }}
        >
          Chưa có tệp nào trong thư viện.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {media.map((item) => (
            <div
              key={item.id}
              className="rounded-[12px] overflow-hidden flex flex-col"
              style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
            >
              <div
                className="aspect-[4/3] w-full flex items-center justify-center overflow-hidden"
                style={{ background: "var(--soft)", color: "var(--mut)" }}
              >
                {item.mimeType.startsWith("image/") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.url}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-mono-code text-xs px-2 text-center">{item.name}</span>
                )}
              </div>
              <div className="p-3 flex flex-col gap-2 text-xs">
                {editingId === item.id ? (
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={editingCaption}
                      onChange={(e) => setEditingCaption(e.target.value)}
                      placeholder="Nhập chú thích..."
                      className="h-[30px] px-2 rounded-[6px] text-xs flex-1 min-w-0"
                      style={{
                        border: "1px solid var(--line)",
                        background: "var(--bg)",
                        color: "var(--ink)",
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => handleSaveCaption(item)}
                      className="px-2 rounded-[6px] font-semibold cursor-pointer"
                      style={{ background: "var(--acc)", color: "var(--on)" }}
                    >
                      Lưu
                    </button>
                  </div>
                ) : (
                  <div className="truncate font-medium" title={item.caption || item.name}>
                    {item.caption || item.name.replace(/\.[^.]+$/, "")}
                  </div>
                )}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleCopyUrl(item.url)}
                      className="cursor-pointer bg-transparent border-0 p-0 font-semibold"
                      style={{ color: "var(--acc)" }}
                    >
                      Copy URL
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (editingId === item.id) {
                          setEditingId(null);
                        } else {
                          setEditingId(item.id);
                          setEditingCaption(item.caption || item.name.replace(/\.[^.]+$/, ""));
                        }
                      }}
                      className="cursor-pointer bg-transparent border-0 p-0"
                      style={{ color: "var(--mut)" }}
                    >
                      {editingId === item.id ? "Huỷ" : "Đổi tên"}
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="cursor-pointer bg-transparent border-0 p-0 text-red-500"
                  >
                    Xoá
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Xoá tệp?"
        message={`Xoá “${deleteTarget?.name}” khỏi Firebase Storage? Các bài viết đang dùng URL này sẽ không hiển thị được ảnh nữa.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
