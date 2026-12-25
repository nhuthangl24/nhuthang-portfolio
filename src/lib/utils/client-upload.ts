import type { MediaItem } from "@/types/portfolio";

const DIRECT_PASSTHROUGH_BYTES = Math.floor(3.2 * 1024 * 1024); // 3.2 MB untouched
const TARGET_MAX_PAYLOAD_BYTES = Math.floor(3.4 * 1024 * 1024); // Safe under Vercel 4.5 MB limit
const MAX_RASTER_INPUT_BYTES = 30 * 1024 * 1024; // 30 MB raw camera photos accepted
const MAX_RAW_BINARY_BYTES = Math.floor(4.2 * 1024 * 1024); // PDF / GIF direct binary limit

export async function prepareFileForUpload(file: File): Promise<File> {
  const isCompressibleRaster =
    file.type.startsWith("image/") &&
    file.type !== "image/svg+xml" &&
    file.type !== "image/gif";

  if (!isCompressibleRaster) {
    if (file.size > MAX_RAW_BINARY_BYTES) {
      throw new Error(
        file.type === "application/pdf"
          ? "File PDF tối đa 4.2MB. Hãy nén nhẹ PDF trước khi tải lên."
          : "Ảnh GIF/SVG tối đa 4.2MB."
      );
    }
    return file;
  }

  if (file.size > MAX_RASTER_INPUT_BYTES) {
    throw new Error("Ảnh gốc tối đa 30MB.");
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
        if (blob.size <= TARGET_MAX_PAYLOAD_BYTES) {
          break;
        }
      }
    }

    bitmap.close?.();

    if (!bestBlob) return file;
    const nextName = file.name.replace(/\.[^/.]+$/, "") + ".webp";
    return new File([bestBlob], nextName, { type: "image/webp" });
  } catch {
    if (file.size > MAX_RAW_BINARY_BYTES) {
      throw new Error("Không thể xử lý ảnh quá lớn trên trình duyệt này (tối đa 4.2MB nếu không nén được).");
    }
    return file;
  }
}

export async function uploadAdminMediaFile(
  rawFile: File,
  options?: { folder?: string; caption?: string }
): Promise<MediaItem> {
  const file = await prepareFileForUpload(rawFile);
  const fd = new FormData();
  fd.append("file", file);
  fd.append(
    "folder",
    options?.folder || (file.type === "application/pdf" ? "documents" : "gallery")
  );
  if (options?.caption) {
    fd.append("caption", options.caption);
  }

  const res = await fetch("/api/admin/media", { method: "POST", body: fd });
  if (res.status === 413) {
    throw new Error("Tệp vượt quá giới hạn tải lên (4.2MB sau khi tối ưu).");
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

  return data.item;
}
