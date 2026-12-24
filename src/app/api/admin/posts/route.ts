import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { getAdminBlogPosts } from "@/services/firestore";
import { blogPostSchema } from "@/lib/validations/schemas";
import { withAdminGuard } from "@/lib/utils/api-helpers";
import { estimateReadingMinutes } from "@/lib/utils/format";
import { revalidatePublicSite } from "@/lib/utils/revalidate";

export async function GET() {
  return withAdminGuard(async () => {
    const posts = await getAdminBlogPosts();
    return NextResponse.json({ posts });
  });
}

export async function POST(req: Request) {
  return withAdminGuard(async () => {
    const raw = await req.json();
    const parsed = blogPostSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu bài viết không hợp lệ." },
        { status: 400 }
      );
    }

    const db = getAdminDb()!;
    const existing = await db
      .collection("blogPosts")
      .where("slug", "==", parsed.data.slug)
      .limit(1)
      .get();

    if (!existing.empty) {
      return NextResponse.json(
        { error: "Đường dẫn (slug) đã tồn tại. Vui lòng chọn đường dẫn khác." },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const publishedAt =
      parsed.data.status === "published"
        ? parsed.data.publishedAt || now
        : parsed.data.publishedAt || null;

    const docData = {
      ...parsed.data,
      readingMinutes:
        parsed.data.readingMinutes || estimateReadingMinutes(parsed.data.content),
      views: 0,
      publishedAt,
      createdAt: now,
      updatedAt: now,
    };

    const ref = await db.collection("blogPosts").add(docData);
    revalidatePublicSite();
    return NextResponse.json({ ok: true, id: ref.id, post: { id: ref.id, ...docData } });
  });
}
