import { NextRequest, NextResponse } from "next/server";

const MAX_CHUNK_BYTES = Math.floor(3.5 * 1024 * 1024); // 3.5 MB per 206 Range response (under Vercel 4.5 MB limit)

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const repo = (process.env.GITHUB_MEDIA_REPO || "nhuthangl24/portfolio-media").trim();
  const sha = (searchParams.get("sha") || "main").trim();
  const path = (searchParams.get("path") || "").trim();
  const type = (searchParams.get("type") || "video/mp4").trim();

  if (!path || path.includes("..") || !/^[a-zA-Z0-9._/-]+$/.test(path) || !/^[a-zA-Z0-9_-]+$/.test(sha)) {
    return NextResponse.json({ error: "Invalid media path" }, { status: 400 });
  }

  const encodedPath = path.split("/").map(encodeURIComponent).join("/");
  const rawUrl = `https://raw.githubusercontent.com/${repo}/${sha}/${encodedPath}`;

  // Parse incoming Range header (default to first chunk so response never exceeds 3.5 MB)
  const rangeHeader = req.headers.get("range");
  let start = 0;
  let requestedEnd: number | null = null;

  if (rangeHeader && rangeHeader.startsWith("bytes=")) {
    const [s, e] = rangeHeader.replace("bytes=", "").split("-");
    const parsedStart = Number.parseInt(s, 10);
    const parsedEnd = e ? Number.parseInt(e, 10) : NaN;
    if (Number.isFinite(parsedStart) && parsedStart >= 0) start = parsedStart;
    if (Number.isFinite(parsedEnd) && parsedEnd >= start) requestedEnd = parsedEnd;
  }

  const clampedEnd =
    requestedEnd !== null
      ? Math.min(requestedEnd, start + MAX_CHUNK_BYTES - 1)
      : start + MAX_CHUNK_BYTES - 1;

  const upstream = await fetch(rawUrl, {
    headers: {
      Range: `bytes=${start}-${clampedEnd}`,
    },
  });

  if (!upstream.ok && upstream.status !== 206) {
    return new NextResponse(null, { status: upstream.status });
  }

  const contentRange = upstream.headers.get("content-range");
  const buf = await upstream.arrayBuffer();
  const safeContentType =
    type === "video/quicktime"
      ? "video/mp4"
      : type.startsWith("video/") || type.startsWith("image/") || type === "application/pdf"
        ? type
        : "video/mp4";

  const headers = new Headers({
    "Content-Type": safeContentType,
    "Accept-Ranges": "bytes",
    "Content-Length": String(buf.byteLength),
    "Cache-Control": "public, max-age=31536000, immutable",
  });

  if (contentRange) {
    headers.set("Content-Range", contentRange);
  }

  return new NextResponse(buf, {
    status: contentRange ? 206 : 200,
    headers,
  });
}
