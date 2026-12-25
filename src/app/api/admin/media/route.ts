import { NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { getAdminDb, getAdminStorage } from "@/lib/firebase/admin";
import {
  isGitHubMediaConfigured,
  uploadToGitHubMedia,
} from "@/lib/github-media";
import { getAdminMedia } from "@/services/firestore";
import { withAdminGuard } from "@/lib/utils/api-helpers";
import { revalidatePublicSite } from "@/lib/utils/revalidate";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
]);
const ALLOWED_PDF_TYPE = "application/pdf";
const ALLOWED_FOLDERS = new Set([
  "profile",
  "projects",
  "blog",
  "thoughts",
  "documents",
  "gallery",
]);
const MAX_INLINE_BYTES = 700 * 1024;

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
      const body = (await req.json()) as { url?: string; caption?: string; name?: string };
      const imageUrl = String(body.url || "").trim();
      if (!imageUrl) {
        return NextResponse.json({ error: "Vui lòng nhập đường dẫn ảnh." }, { status: 400 });
      }
      try {
        const parsed = new URL(imageUrl);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          throw new Error("Invalid protocol");
        }
      } catch {
        return NextResponse.json({ error: "Đường dẫn ảnh không hợp lệ." }, { status: 400 });
      }

      const caption = String(body.caption || "").trim();
      const name = String(body.name || caption || "image").trim().slice(0, 120);
      const mediaDoc = {
        name,
        ...(caption ? { caption } : {}),
        url: imageUrl,
        storagePath: "external-url",
        folder: "blog" as const,
        mimeType: "image/jpeg",
        sizeBytes: 0,
        createdAt: new Date().toISOString(),
      };
      const ref = await db.collection("media").add(mediaDoc);
      revalidatePublicSite();
      return NextResponse.json({ ok: true, id: ref.id, item: { id: ref.id, ...mediaDoc } });
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") || "blog");
    const folder = ALLOWED_FOLDERS.has(folderRaw) ? folderRaw : "blog";
    const caption = String(formData.get("caption") || "").trim();

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Vui lòng chọn tệp tải lên." }, { status: 400 });
    }

    const isPdf = file.type === ALLOWED_PDF_TYPE;
    const isImage = ALLOWED_IMAGE_TYPES.has(file.type);
    if (!isPdf && !isImage) {
      return NextResponse.json(
        { error: "Chỉ hỗ trợ ảnh (JPEG, PNG, WebP, GIF, SVG) hoặc PDF." },
        { status: 400 }
      );
    }

    const maxBytes = 20 * 1024 * 1024;
    if (file.size > maxBytes) {
      return NextResponse.json(
        { error: "Tệp tải lên tối đa 20MB." },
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
          { error: "Chưa cấu hình kho lưu trữ tệp nên chưa thể lưu PDF." },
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
