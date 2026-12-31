import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { getMusicTracks } from "@/services/firestore";
import { musicTrackSchema } from "@/lib/validations/schemas";
import { withAdminGuard } from "@/lib/utils/api-helpers";
import { revalidatePublicSite } from "@/lib/utils/revalidate";

export async function GET() {
  return withAdminGuard(async () => {
    const tracks = await getMusicTracks();
    return NextResponse.json({ tracks });
  });
}

async function fetchTrackMeta(
  rawUrl: string,
  source: "spotify" | "youtube"
): Promise<{ title?: string; coverUrl?: string }> {
  try {
    const cleanUrl = rawUrl.split("?")[0];
    const endpoint =
      source === "spotify"
        ? `https://open.spotify.com/oembed?url=${encodeURIComponent(cleanUrl)}`
        : `https://www.youtube.com/oembed?url=${encodeURIComponent(rawUrl)}&format=json`;
    const res = await fetch(endpoint, { next: { revalidate: 0 } });
    if (!res.ok) return {};
    const data = (await res.json()) as { title?: string; thumbnail_url?: string };
    return {
      title: data.title?.trim() || undefined,
      coverUrl: data.thumbnail_url?.trim() || undefined,
    };
  } catch {
    return {};
  }
}

export async function POST(req: Request) {
  return withAdminGuard(async () => {
    const raw = await req.json();
    const parsed = musicTrackSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Thông tin bài nhạc không hợp lệ." },
        { status: 400 }
      );
    }

    const db = getAdminDb()!;
    const source = parsed.data.url.includes("spotify.com") ? "spotify" : "youtube";
    const cleanUrl = source === "spotify" ? parsed.data.url.split("?")[0] : parsed.data.url;
    const meta = await fetchTrackMeta(parsed.data.url, source);
    const manualTitle = parsed.data.title.trim();
    const title =
      manualTitle ||
      meta.title ||
      (source === "spotify" ? "Spotify Playlist" : "YouTube Video");
    const customTitle = Boolean(manualTitle && manualTitle !== meta.title);
    const existingCount = (await db.collection("music").count().get()).data().count;

    const docData = {
      title,
      customTitle,
      url: cleanUrl,
      source,
      mood: parsed.data.mood || (source === "spotify" ? "Spotify Playlist" : "YouTube"),
      ...(meta.coverUrl ? { coverUrl: meta.coverUrl } : {}),
      gradientIndex: existingCount % 5,
      createdAt: new Date().toISOString(),
    };

    const ref = await db.collection("music").add(docData);
    revalidatePublicSite();
    return NextResponse.json({ ok: true, id: ref.id, track: { id: ref.id, ...docData } });
  });
}

export async function DELETE(req: Request) {
  return withAdminGuard(async () => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Thiếu ID bài nhạc." }, { status: 400 });
    }
    const db = getAdminDb()!;
    await db.collection("music").doc(id).delete();
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  });
}
