"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { MediaItem } from "@/types/portfolio";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { useToast } from "@/components/shared/ToastProvider";
import { uploadAdminMediaFile } from "@/lib/utils/client-upload";

const FILE_ACCEPT =
  "image/*,video/mp4,video/webm,video/quicktime,video/ogg,application/pdf";

function isVideoMedia(item: MediaItem): boolean {
  return (
    Boolean(item.mimeType?.startsWith("video/")) ||
    /\.(mp4|webm|mov|ogv)(\?|#|$)/i.test(item.url || "")
  );
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function AdminMediaClient({ initialMedia }: { initialMedia: MediaItem[] }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [media, setMedia] = useState(initialMedia);
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string>("");
  const [uploadPct, setUploadPct] = useState<number>(0);
  const [dragActive, setDragActive] = useState(false);
  const [filter, setFilter] = useState<"all" | "image" | "video" | "doc">("all");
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
        showToast("Không thể đổi tên.", "error");
        return;
      }
      setMedia((prev) =>
        prev.map((m) => (m.id === item.id ? { ...m, caption: editingCaption.trim() } : m))
      );
      setEditingId(null);
      showToast("Đã cập nhật chú thích.", "success");
      router.refresh();
    } catch {
      showToast("Lỗi kết nối.", "error");
    }
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const list = Array.from(files);
    setUploading(true);
    setUploadPct(0);
    try {
      for (let i = 0; i < list.length; i++) {
        const rawFile = list[i];
        const prefix = list.length > 1 ? `(${i + 1}/${list.length}) ` : "";
        setUploadStatus(`${prefix}${rawFile.name}`);
        setUploadPct(5);
        try {
          const item = await uploadAdminMediaFile(rawFile, {
            folder: rawFile.type === "application/pdf" ? "documents" : "gallery",
            onProgress: (pct) => setUploadPct(pct),
          });
          setMedia((prev) => [item, ...prev]);
          showToast(`Đã tải lên ${rawFile.name}`, "success");
        } catch (err) {
          const msg = err instanceof Error ? err.message : `Lỗi khi tải ${rawFile.name}`;
          showToast(msg, "error");
        }
      }
      router.refresh();
    } finally {
      setUploading(false);
      setUploadStatus("");
      setUploadPct(0);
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
        showToast(data.error || "Không thể thêm media.", "error");
        return;
      }
      setMedia((prev) => [data.item, ...prev]);
      setLinkUrl("");
      setLinkCaption("");
      showToast("Đã thêm vào thư viện.", "success");
      router.refresh();
    } catch {
      showToast("Lỗi kết nối.", "error");
    } finally {
      setAddingLink(false);
    }
  };

  const handleCopyUrl = async (url: string) => {
    try {
      const fullUrl = url.startsWith("/")
        ? `${window.location.origin}${url}`
        : url;
      await navigator.clipboard.writeText(fullUrl);
      showToast("Đã sao chép đường dẫn.", "success");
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
      showToast("Đã xoá tệp khỏi kho lưu trữ.", "success");
      router.refresh();
    } catch {
      showToast("Lỗi kết nối.", "error");
    }
  };

  const filteredMedia = media.filter((item) => {
    if (filter === "video") return isVideoMedia(item);
    if (filter === "image") return !isVideoMedia(item) && item.mimeType.startsWith("image/");
    if (filter === "doc") return !isVideoMedia(item) && !item.mimeType.startsWith("image/");
    return true;
  });

  const videoCount = media.filter(isVideoMedia).length;
  const imageCount = media.filter(
    (m) => !isVideoMedia(m) && m.mimeType.startsWith("image/")
  ).length;
  const docCount = media.length - videoCount - imageCount;

  return (
    <>
      <div className="flex flex-wrap gap-3 justify-between items-center">
        <h1 className="m-0 font-display font-bold text-[28px] leading-[1.2] tracking-[-0.01em]">
          Thư viện Media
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
            {uploading ? `Đang tải (${uploadPct}%)...` : "Tải ảnh / video"}
            <input
              type="file"
              multiple
              accept={FILE_ACCEPT}
              className="hidden"
              onChange={(e) => {
                handleUpload(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
          <div className="hidden md:block">
            <ThemeToggle />
          </div>
        </div>
      </div>

      <label
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          handleUpload(e.dataTransfer.files);
        }}
        className="block rounded-[14px] p-8 text-center cursor-pointer transition-colors"
        style={{
          border: `2px dashed ${dragActive ? "var(--acc)" : "var(--line)"}`,
          background: dragActive ? "var(--soft)" : "transparent",
          color: "var(--mut)",
        }}
      >
        <div className="flex flex-col items-center gap-1.5">
          <span className="font-medium" style={{ color: "var(--ink)" }}>
            Kéo thả ảnh, video (MP4, WebM, MOV) hoặc PDF vào đây để tải lên
          </span>
          <span className="text-xs">
            Ảnh hỗ trợ tới 35MB (tự tối ưu 2K) · Video hỗ trợ tới 60MB phát trực tiếp qua CDN
          </span>
        </div>
        {uploading && (
          <div className="max-w-md mx-auto mt-4 flex flex-col gap-1.5">
            <div className="flex justify-between text-xs font-mono-code">
              <span className="truncate">{uploadStatus}</span>
              <span>{uploadPct}%</span>
            </div>
            <div
              className="w-full h-2 rounded-full overflow-hidden"
              style={{ background: "var(--soft)" }}
            >
              <div
                className="h-full transition-all duration-200"
                style={{ width: `${uploadPct}%`, background: "var(--acc)" }}
              />
            </div>
          </div>
        )}
        <input
          type="file"
          multiple
          accept={FILE_ACCEPT}
          className="hidden"
          onChange={(e) => {
            handleUpload(e.target.files);
            e.target.value = "";
          }}
        />
      </label>

      <form
        onSubmit={handleAddByLink}
        className="rounded-[14px] p-4 flex flex-wrap gap-3 items-end"
        style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
      >
        <div className="flex flex-col gap-1 flex-[2_1_240px]">
          <label htmlFor="media-url" className="text-[13px] font-semibold">
            Hoặc thêm ảnh / video bằng link URL (.jpg, .png, .gif, .mp4, .webm...)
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

      {media.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "all", label: `Tất cả (${media.length})` },
              { key: "image", label: `Ảnh (${imageCount})` },
              { key: "video", label: `Video (${videoCount})` },
              ...(docCount > 0 ? [{ key: "doc" as const, label: `Tài liệu (${docCount})` }] : []),
            ] as const
          ).map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className="px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors"
                style={{
                  background: active ? "var(--acc)" : "var(--surf)",
                  color: active ? "var(--on)" : "var(--ink)",
                  border: `1px solid ${active ? "var(--acc)" : "var(--line)"}`,
                }}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {filteredMedia.length === 0 ? (
        <div
          className="rounded-[14px] p-6 text-sm"
          style={{ background: "var(--surf)", border: "1px solid var(--line)", color: "var(--mut)" }}
        >
          Chưa có tệp nào trong mục này.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredMedia.map((item) => {
            const isVideo = isVideoMedia(item);
            const sizeLabel = formatBytes(item.sizeBytes);
            return (
              <div
                key={item.id}
                className="rounded-[12px] overflow-hidden flex flex-col"
                style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
              >
                <div
                  className="relative aspect-[4/3] w-full flex items-center justify-center overflow-hidden"
                  style={{ background: "var(--soft)", color: "var(--mut)" }}
                >
                  {isVideo ? (
                    <>
                      <video
                        src={
                          item.url && !item.url.includes("#")
                            ? `${item.url}#t=0.001`
                            : item.url
                        }
                        controls
                        playsInline
                        preload="metadata"
                        className="w-full h-full object-cover bg-black"
                      />
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md text-[10px] font-mono-code font-semibold text-white bg-black/65 backdrop-blur-sm pointer-events-none">
                        VIDEO{sizeLabel ? ` · ${sizeLabel}` : ""}
                      </span>
                    </>
                  ) : item.mimeType.startsWith("image/") ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.url}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="font-mono-code text-xs px-2 text-center">
                      {item.name}
                      {sizeLabel ? ` (${sizeLabel})` : ""}
                    </span>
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
            );
          })}
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Xoá tệp?"
        message={`Xoá “${deleteTarget?.name}” khỏi kho lưu trữ CDN? Các trang đang dùng URL này sẽ không hiển thị được nữa.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
