import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { projectLabSchema } from "@/lib/validations/schemas";
import { withAdminGuard } from "@/lib/utils/api-helpers";
import { revalidatePublicSite } from "@/lib/utils/revalidate";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  return withAdminGuard(async () => {
    const { id } = await context.params;
    const raw = await req.json();
    const parsed = projectLabSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu lab không hợp lệ." },
        { status: 400 }
      );
    }

    const db = getAdminDb()!;
    const docRef = db.collection("projects").doc(id);
    const snap = await docRef.get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Không tìm thấy lab." }, { status: 404 });
    }

    const dup = await db
      .collection("projects")
      .where("slug", "==", parsed.data.slug)
      .limit(2)
      .get();
    if (dup.docs.some((d) => d.id !== id)) {
      return NextResponse.json({ error: "Slug đã tồn tại." }, { status: 409 });
    }

    const now = new Date().toISOString();
    const prev = snap.data()!;
    const updateData = {
      ...parsed.data,
      publishedAt:
        parsed.data.status === "published" ? prev.publishedAt || now : prev.publishedAt || null,
      updatedAt: now,
    };

    await docRef.update(updateData);
    revalidatePublicSite();
    return NextResponse.json({ ok: true, project: { id, ...prev, ...updateData } });
  });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  return withAdminGuard(async () => {
    const { id } = await context.params;
    const db = getAdminDb()!;
    await db.collection("projects").doc(id).delete();
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  });
}
