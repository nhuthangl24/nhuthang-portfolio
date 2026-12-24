import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { getBlogPostById } from "@/services/firestore";
import { blogPostSchema } from "@/lib/validations/schemas";
import { withAdminGuard } from "@/lib/utils/api-helpers";
import { estimateReadingMinutes } from "@/lib/utils/format";
import { revalidatePublicSite } from "@/lib/utils/revalidate";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  return withAdminGuard(async () => {
    const { id } = await context.params;
    const post = await getBlogPostById(id);
    if (!post) {
      return NextResponse.json({ error: "Không tìm thấy bài viết." }, { status: 404 });
    }
    return NextResponse.json({ post });
  });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  return withAdminGuard(async () => {
    const { id } = await context.params;
    const raw = await req.json();
    const parsed = blogPostSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu không hợp lệ." },
        { status: 400 }
      );
    }

    const db = getAdminDb()!;
    const docRef = db.collection("blogPosts").doc(id);
    const snap = await docRef.get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Không tìm thấy bài viết." }, { status: 404 });
    }

    const dup = await db
      .collection("blogPosts")
      .where("slug", "==", parsed.data.slug)
      .limit(2)
      .get();
    const hasConflict = dup.docs.some((d) => d.id !== id);
    if (hasConflict) {
      return NextResponse.json(
        { error: "Đường dẫn (slug) đã được dùng cho bài viết khác." },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const prev = snap.data()!;
    const publishedAt =
      parsed.data.status === "published"
        ? parsed.data.publishedAt || prev.publishedAt || now
        : parsed.data.publishedAt ?? prev.publishedAt ?? null;

    const updateData = {
      ...parsed.data,
      readingMinutes:
        parsed.data.readingMinutes || estimateReadingMinutes(parsed.data.content),
      publishedAt,
      updatedAt: now,
    };

    await docRef.update(updateData);
    revalidatePublicSite();
    return NextResponse.json({ ok: true, post: { id, ...prev, ...updateData } });
  });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  return withAdminGuard(async () => {
    const { id } = await context.params;
    const db = getAdminDb()!;
    await db.collection("blogPosts").doc(id).delete();
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  });
}
