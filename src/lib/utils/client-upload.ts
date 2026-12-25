import type { MediaItem } from "@/types/portfolio";

const DIRECT_PASSTHROUGH_BYTES = Math.floor(3.0 * 1024 * 1024); // <= 3.0 MB sent through server route
const TARGET_MAX_IMAGE_BYTES = Math.floor(3.0 * 1024 * 1024);
const MAX_RASTER_INPUT_BYTES = 35 * 1024 * 1024; // 35 MB raw camera photos
const MAX_VIDEO_OR_BINARY_BYTES = 60 * 1024 * 1024; // 60 MB videos / PDFs / GIFs via direct CDN upload

function normalizeFileMimeType(file: File): string {
  if (file.type) return file.type;
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".mp4") || lower.endsWith(".m4v")) return "video/mp4";
  if (lower.endsWith(".webm")) return "video/webm";
  if (lower.endsWith(".mov")) return "video/quicktime";
  if (lower.endsWith(".ogv") || lower.endsWith(".ogg")) return "video/ogg";
  if (lower.endsWith(".pdf")) return "application/pdf";
  return "application/octet-stream";
}

function fileToBase64(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      const comma = result.indexOf(",");
      resolve(comma >= 0 ? result.slice(comma + 1) : result);
    };
    reader.onerror = () => reject(new Error("Không thể đọc tệp trên trình duyệt."));
    reader.readAsDataURL(file);
  });
}

export async function prepareFileForUpload(file: File): Promise<File> {
  const mime = normalizeFileMimeType(file);
  const isCompressibleRaster =
    mime.startsWith("image/") &&
    mime !== "image/svg+xml" &&
    mime !== "image/gif";

  if (!isCompressibleRaster) {
    if (file.size > MAX_VIDEO_OR_BINARY_BYTES) {
      throw new Error(
        mime.startsWith("video/")
          ? "Video tải lên tối đa 60MB."
          : "Tệp tải lên tối đa 60MB."
      );
    }
    if (!file.type && mime !== "application/octet-stream") {
      return new File([file], file.name, { type: mime });
    }
    return file;
  }

  if (file.size > MAX_RASTER_INPUT_BYTES) {
    throw new Error("Ảnh gốc tối đa 35MB.");
  }

  if (file.size <= DIRECT_PASSTHROUGH_BYTES) {
    return file;
  }

  try {
    const bitmap = await createImageBitmap(file);
    const passes: Array<{ maxDim: number; quality: number }> = [
      { maxDim: 2560, quality: 0.88 },
      { maxDim: 2200, quality: 0.82 },
      { maxDim: 1920, quality: 0.76 },
    ];

    let bestBlob: Blob | null = null;
    for (const pass of passes) {
      const scale = Math.min(1, pass.maxDim / Math.max(bitmap.width, bitmap.height));
      const w = Math.max(1, Math.round(bitmap.width * scale));
      const h = Math.max(1, Math.round(bitmap.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) break;
      ctx.drawImage(bitmap, 0, 0, w, h);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", pass.quality)
      );
      if (blob) {
        bestBlob = blob;
        if (blob.size <= TARGET_MAX_IMAGE_BYTES) {
          break;
        }
      }
    }

    bitmap.close?.();

    if (!bestBlob) return file;
    const nextName = file.name.replace(/\.[^/.]+$/, "") + ".webp";
    return new File([bestBlob], nextName, { type: "image/webp" });
  } catch {
    return file;
  }
}

async function uploadLargeFileDirectToCdn(
  file: File,
  folder: string,
  caption?: string,
  onProgress?: (percent: number) => void
): Promise<MediaItem> {
  onProgress?.(3);
  const prepRes = await fetch("/api/admin/media/direct", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      fileName: file.name,
      mimeType: normalizeFileMimeType(file),
      sizeBytes: file.size,
      folder,
    }),
  });

  const prepJson = (await prepRes.json().catch(() => ({}))) as {
    error?: string;
    token?: string;
    repo?: string;
    repoPath?: string;
    uploadUrl?: string;
    commitMessage?: string;
  };

  if (!prepRes.ok || !prepJson.uploadUrl || !prepJson.token || !prepJson.repoPath) {
    throw new Error(prepJson.error || "Không thể khởi tạo tải lên CDN trực tiếp.");
  }

  onProgress?.(10);
  const b64 = await fileToBase64(file);
  const payload = JSON.stringify({
    message: prepJson.commitMessage || "cam on chiphung",
    content: b64,
  });

  const ghResult = await new Promise<{
    content?: { sha?: string };
    commit?: { sha?: string };
  }>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", prepJson.uploadUrl!);
    xhr.setRequestHeader("Authorization", `Bearer ${prepJson.token}`);
    xhr.setRequestHeader("Accept", "application/vnd.github+json");
    xhr.setRequestHeader("Content-Type", "application/json");
    xhr.setRequestHeader("X-GitHub-Api-Version", "2022-11-28");

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable) {
        const pct = 12 + Math.round((ev.loaded / ev.total) * 82);
        onProgress?.(Math.min(95, pct));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          resolve(JSON.parse(xhr.responseText));
        } catch {
          reject(new Error("Phản hồi CDN không hợp lệ."));
        }
      } else {
        reject(new Error(`Tải lên CDN thất bại (HTTP ${xhr.status}).`));
      }
    };
    xhr.onerror = () => reject(new Error("Mất kết nối khi đang tải video/tệp lớn lên CDN."));
    xhr.send(payload);
  });

  onProgress?.(97);
  const finRes = await fetch("/api/admin/media", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      finalizeDirect: {
        name: file.name,
        caption,
        mimeType: normalizeFileMimeType(file),
        sizeBytes: file.size,
        folder,
        repo: prepJson.repo || "nhuthangl24/portfolio-media",
        repoPath: prepJson.repoPath,
        commitSha: ghResult.commit?.sha || "main",
        blobSha: ghResult.content?.sha || "",
      },
    }),
  });

  const finData = (await finRes.json().catch(() => ({}))) as {
    item?: MediaItem;
    error?: string;
  };

  if (!finRes.ok || !finData.item) {
    throw new Error(finData.error || "Không thể lưu thông tin tệp vào cơ sở dữ liệu.");
  }

  onProgress?.(100);
  return finData.item;
}

export async function uploadAdminMediaFile(
  rawFile: File,
  options?: {
    folder?: string;
    caption?: string;
    onProgress?: (percent: number) => void;
  }
): Promise<MediaItem> {
  const file = await prepareFileForUpload(rawFile);
  const mime = normalizeFileMimeType(file);
  const folder =
    options?.folder || (mime === "application/pdf" ? "documents" : "gallery");

  // Any file > 3.0 MB (including 5-60 MB videos, large GIFs, or PDFs) uploads directly
  // from browser to GitHub CDN, completely bypassing Vercel's 4.5 MB function payload limit!
  if (file.size > DIRECT_PASSTHROUGH_BYTES) {
    return uploadLargeFileDirectToCdn(file, folder, options?.caption, options?.onProgress);
  }

  options?.onProgress?.(20);
  const fd = new FormData();
  fd.append("file", file);
  fd.append("folder", folder);
  if (options?.caption) {
    fd.append("caption", options.caption);
  }

  const res = await fetch("/api/admin/media", { method: "POST", body: fd });
  if (res.status === 413) {
    return uploadLargeFileDirectToCdn(file, folder, options?.caption, options?.onProgress);
  }

  let data: { ok?: boolean; item?: MediaItem; error?: string } = {};
  try {
    data = (await res.json()) as typeof data;
  } catch {
    throw new Error(`Tải tệp thất bại (HTTP ${res.status}).`);
  }

  if (!res.ok || !data.item) {
    throw new Error(data.error || `Lỗi khi tải ${rawFile.name}`);
  }

  options?.onProgress?.(100);
  return data.item;
}
