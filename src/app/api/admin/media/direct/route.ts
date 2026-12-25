import { NextResponse } from "next/server";
import { withAdminGuard } from "@/lib/utils/api-helpers";
import { prepareGitHubDirectUpload } from "@/lib/github-media";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/ogg",
  "application/pdf",
]);

const ALLOWED_FOLDERS = new Set([
  "profile",
  "projects",
  "blog",
  "thoughts",
  "documents",
  "gallery",
]);

const MAX_DIRECT_BYTES = 60 * 1024 * 1024; // 60 MB

export async function POST(req: Request) {
  return withAdminGuard(async () => {
    const body = (await req.json()) as {
      fileName?: string;
      mimeType?: string;
      sizeBytes?: number;
      folder?: string;
    };

    const fileName = String(body.fileName || "").trim();
    const mimeType = String(body.mimeType || "").trim();
    const sizeBytes = Number(body.sizeBytes || 0);
    const folderRaw = String(body.folder || "gallery").trim();
    const folder = ALLOWED_FOLDERS.has(folderRaw) ? folderRaw : "gallery";

    if (!fileName || !ALLOWED_TYPES.has(mimeType)) {
      return NextResponse.json(
        { error: "Định dạng không hỗ trợ. Chỉ nhận ảnh, video (MP4, WebM, MOV) hoặc PDF." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(sizeBytes) || sizeBytes <= 0 || sizeBytes > MAX_DIRECT_BYTES) {
      return NextResponse.json(
        { error: "Dung lượng tệp tối đa 60MB." },
        { status: 400 }
      );
    }

    const prepared = await prepareGitHubDirectUpload({ fileName, folder });
    if (!prepared) {
      return NextResponse.json(
        { error: "Kho lưu trữ CDN chưa được cấu hình." },
        { status: 503 }
      );
    }

    return NextResponse.json({ ok: true, ...prepared });
  });
}
