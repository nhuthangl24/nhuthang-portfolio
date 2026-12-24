import { NextResponse } from "next/server";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { getSiteSettings } from "@/services/firestore";
import { commentCreateSchema } from "@/lib/validations/schemas";
import { checkRateLimit } from "@/lib/utils/api-helpers";
import { revalidatePath } from "next/cache";

export async function POST(req: Request) {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Hệ thống chưa được kết nối Firebase." },
      { status: 503 }
    );
  }

  const ip = req.headers.get("x-forwarded-for") || "local";
  if (!checkRateLimit(`comment:${ip}`, 8, 60_000)) {
    return NextResponse.json(
      { error: "Bạn gửi hơi nhanh, vui lòng thử lại sau một phút." },
      { status: 429 }
    );
  }

  try {
    const raw = await req.json();
    const parsed = commentCreateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu không hợp lệ." },
        { status: 400 }
      );
    }

    const db = getAdminDb()!;
    const postDoc = await db.collection("blogPosts").doc(parsed.data.postId).get();
    if (!postDoc.exists || postDoc.data()?.status !== "published") {
      return NextResponse.json({ error: "Bài viết không tồn tại." }, { status: 404 });
    }

    const settings = await getSiteSettings();
    const status = settings.moderateComments ? "pending" : "approved";
    const now = new Date().toISOString();

    const docRef = await db.collection("comments").add({
      postId: parsed.data.postId,
      postTitle: parsed.data.postTitle,
      postSlug: parsed.data.postSlug,
      authorName: parsed.data.authorName,
      content: parsed.data.content,
      status,
      createdAt: now,
    });

    if (status === "approved") {
      revalidatePath(`/blog/${parsed.data.postSlug}`, "page");
    }

    return NextResponse.json({
      ok: true,
      id: docRef.id,
      status,
      message:
        status === "pending"
          ? "Bình luận đã được gửi và đang chờ duyệt."
          : "Bình luận đã được đăng.",
    });
  } catch {
    return NextResponse.json({ error: "Không thể gửi bình luận." }, { status: 500 });
  }
}
