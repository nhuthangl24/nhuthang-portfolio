import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { thoughtNoteSchema } from "@/lib/validations/schemas";
import { withAdminGuard } from "@/lib/utils/api-helpers";
import { revalidatePublicSite } from "@/lib/utils/revalidate";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  return withAdminGuard(async () => {
    const { id } = await context.params;
    const raw = await req.json();
    const parsed = thoughtNoteSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu không hợp lệ." },
        { status: 400 }
      );
    }

    const db = getAdminDb()!;
    const docRef = db.collection("thoughts").doc(id);
    const snap = await docRef.get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Không tìm thấy note." }, { status: 404 });
    }

    const now = new Date().toISOString();
    const prev = snap.data()!;
    const updateData = {
      ...parsed.data,
      publishedAt:
        parsed.data.status === "published" ? prev.publishedAt || now : null,
      updatedAt: now,
    };

    await docRef.update(updateData);
    revalidatePublicSite();
    return NextResponse.json({ ok: true, thought: { id, ...prev, ...updateData } });
  });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  return withAdminGuard(async () => {
    const { id } = await context.params;
    const db = getAdminDb()!;
    await db.collection("thoughts").doc(id).delete();
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  });
}
