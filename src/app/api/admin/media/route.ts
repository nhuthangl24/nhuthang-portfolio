import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getAdminDb, getAdminStorage } from "@/lib/firebase/admin";
import {
  buildGitHubMediaUrl,
  isGitHubMediaConfigured,
  uploadToGitHubMedia,
} from "@/lib/github-media";
import { getAdminMedia } from "@/services/firestore";
import { withAdminGuard } from "@/lib/utils/api-helpers";
import { revalidatePublicSite } from "@/lib/utils/revalidate";
import type { MediaItem } from "@/types/portfolio";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);
const ALLOWED_VIDEO_TYPES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/ogg",
]);
const ALLOWED_PDF_TYPE = "application/pdf";
const ALLOWED_FOLDERS = new Set<MediaItem["folder"]>([
  "profile",
  "projects",
  "blog",
  "thoughts",
  "documents",
  "gallery",
]);
const MAX_INLINE_BYTES = 700 * 1024;

function inferMimeFromUrl(rawUrl: string): string | null {
  try {
    const pathname = new URL(rawUrl).pathname.toLowerCase();
    if (pathname.endsWith(".mp4") || pathname.endsWith(".m4v")) return "video/mp4";
    if (pathname.endsWith(".webm")) return "video/webm";
    if (pathname.endsWith(".mov")) return "video/quicktime";
    if (pathname.endsWith(".ogv") || pathname.endsWith(".ogg")) return "video/ogg";
    if (pathname.endsWith(".gif")) return "image/gif";
    if (pathname.endsWith(".webp")) return "image/webp";
    if (pathname.endsWith(".png")) return "image/png";
    if (pathname.endsWith(".svg")) return "image/svg+xml";
    if (pathname.endsWith(".pdf")) return "application/pdf";
    if (pathname.endsWith(".jpg") || pathname.endsWith(".jpeg")) return "image/jpeg";
  } catch {
    // ignore
  }
  return null;
}

async function detectRemoteMimeType(url: string): Promise<string> {
  const byExt = inferMimeFromUrl(url);
  if (byExt) return byExt;

  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 2500);
    const res = await fetch(url, { method: "HEAD", signal: ctrl.signal });
    clearTimeout(timer);
    const ct = (res.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
    if (
      ct.startsWith("video/") ||
      ct.startsWith("image/") ||
      ct === "application/pdf"
    ) {
      return ct;
    }
  } catch {
    // fall back to image/jpeg
  }

  return "image/jpeg";
}

export async function GET() {
  return withAdminGuard(async () => {
    const media = await getAdminMedia();
    return NextResponse.json({ media });
  });
}

export async function POST(req: Request) {
  return withAdminGuard(async () => {
    const db = getAdminDb();
    if (!db) {
      return NextResponse.json(
        { error: "Firestore chưa được cấu hình." },
        { status: 503 }
      );
    }

    const contentType = req.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      const body = (await req.json()) as {
        url?: string;
        caption?: string;
        name?: string;
        finalizeDirect?: {
          name: string;
          caption?: string;
          mimeType: string;
          sizeBytes: number;
          folder: string;
          repo: string;
          repoPath: string;
          commitSha: string;
          blobSha: string;
        };
      };

      // Case A: Finalizing a direct browser-to-GitHub large file/video upload
      if (body.finalizeDirect) {
        const d = body.finalizeDirect;
        const folderRaw = String(d.folder || "gallery") as MediaItem["folder"];
        const folder: MediaItem["folder"] = ALLOWED_FOLDERS.has(folderRaw)
          ? folderRaw
          : "gallery";
        const caption = String(d.caption || "").trim();
        const mimeType = String(d.mimeType || "video/mp4").trim();
        const sizeBytes = Math.max(0, Number(d.sizeBytes || 0));
        const url = buildGitHubMediaUrl({
          repo: String(d.repo || process.env.GITHUB_MEDIA_REPO || "nhuthangl24/portfolio-media"),
          commitSha: String(d.commitSha || "main"),
          repoPath: String(d.repoPath),
          sizeBytes,
          mimeType,
        });
        const storagePath = d.blobSha
          ? `gh:${d.blobSha}:${d.repoPath}`
          : `gh::${d.repoPath}`;

        const mediaDoc = {
          name: String(d.name || "media").trim().slice(0, 140),
          ...(caption ? { caption } : {}),
          url,
          storagePath,
          folder,
          mimeType,
          sizeBytes,
          createdAt: new Date().toISOString(),
        };
        const ref = await db.collection("media").add(mediaDoc);
        revalidatePublicSite();
        return NextResponse.json({ ok: true, id: ref.id, item: { id: ref.id, ...mediaDoc } });
      }

      // Case B: Adding an external image or video link by URL
      const mediaUrl = String(body.url || "").trim();
      if (!mediaUrl) {
        return NextResponse.json({ error: "Vui lòng nhập đường dẫn ảnh hoặc video." }, { status: 400 });
      }
      try {
        const parsed = new URL(mediaUrl);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          throw new Error("Invalid protocol");
        }
      } catch {
        return NextResponse.json({ error: "Đường dẫn không hợp lệ." }, { status: 400 });
      }

      const mimeType = await detectRemoteMimeType(mediaUrl);
      const caption = String(body.caption || "").trim();
      const fallbackName = mimeType.startsWith("video/") ? "video" : "image";
      const name = String(body.name || caption || fallbackName).trim().slice(0, 120);
      const mediaDoc = {
        name,
        ...(caption ? { caption } : {}),
        url: mediaUrl,
        storagePath: "external-url",
        folder: "gallery" as const,
        mimeType,
        sizeBytes: 0,
        createdAt: new Date().toISOString(),
      };
      const ref = await db.collection("media").add(mediaDoc);
      revalidatePublicSite();
      return NextResponse.json({ ok: true, id: ref.id, item: { id: ref.id, ...mediaDoc } });
    }

    // Case C: Standard multipart upload (for files <= 3.2 MB)
    const formData = await req.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") || "gallery") as MediaItem["folder"];
    const folder: MediaItem["folder"] = ALLOWED_FOLDERS.has(folderRaw) ? folderRaw : "gallery";
    const caption = String(formData.get("caption") || "").trim();

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Vui lòng chọn tệp tải lên." }, { status: 400 });
    }

    const isPdf = file.type === ALLOWED_PDF_TYPE;
    const isImage = ALLOWED_IMAGE_TYPES.has(file.type);
    const isVideo = ALLOWED_VIDEO_TYPES.has(file.type);
    if (!isPdf && !isImage && !isVideo) {
      return NextResponse.json(
        { error: "Chỉ hỗ trợ ảnh (JPEG, PNG, WebP, GIF, SVG), video (MP4, WebM, MOV) hoặc PDF." },
        { status: 400 }
      );
    }

    const maxBytes = 60 * 1024 * 1024;
    if (file.size > maxBytes) {
      return NextResponse.json(
        { error: "Tệp tải lên tối đa 60MB." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const storage = getAdminStorage();

    let bucketExists = false;
    if (storage) {
      try {
        const [exists] = await storage.bucket().exists();
        bucketExists = exists;
      } catch {
        bucketExists = false;
      }
    }

    let url = "";
    let storagePath = "";

    if (storage && bucketExists) {
      const bucket = storage.bucket();
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      storagePath = `${folder}/${Date.now()}-${safeName}`;
      const token = randomUUID();

      const gcsFile = bucket.file(storagePath);
      await gcsFile.save(buffer, {
        metadata: {
          contentType: file.type,
          metadata: {
            firebaseStorageDownloadTokens: token,
          },
        },
      });

      url = `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodeURIComponent(
        storagePath
      )}?alt=media&token=${token}`;
    } else if (isGitHubMediaConfigured()) {
      try {
        const uploaded = await uploadToGitHubMedia({
          buffer,
          folder,
          fileName: file.name,
          mimeType: file.type,
        });
        url = uploaded.url;
        storagePath = uploaded.storagePath;
      } catch (err) {
        console.error("[media] GitHub CDN upload error:", err);
        return NextResponse.json(
          { error: "Không thể tải tệp lên kho lưu trữ CDN. Vui lòng thử lại." },
          { status: 502 }
        );
      }
    } else {
      if (!isImage) {
        return NextResponse.json(
          { error: "Chưa cấu hình kho lưu trữ CDN nên chưa thể lưu video/PDF." },
          { status: 503 }
        );
      }
      if (buffer.length > MAX_INLINE_BYTES) {
        return NextResponse.json(
          {
            error:
              "Kho lưu trữ CDN chưa cấu hình nên ảnh tối đa 700KB. Bạn có thể thêm bằng link URL.",
          },
          { status: 413 }
        );
      }
      storagePath = "firestore-inline";
      url = `data:${file.type};base64,${buffer.toString("base64")}`;
    }

    const mediaDoc = {
      name: file.name,
      ...(caption ? { caption } : {}),
      url,
      storagePath,
      folder,
      mimeType: file.type,
      sizeBytes: buffer.length,
      createdAt: new Date().toISOString(),
    };

    const ref = await db.collection("media").add(mediaDoc);
    revalidatePublicSite();
    return NextResponse.json({ ok: true, id: ref.id, item: { id: ref.id, ...mediaDoc } });
  });
}
