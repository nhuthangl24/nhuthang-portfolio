import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { getAdminComments } from "@/services/firestore";
import { withAdminGuard } from "@/lib/utils/api-helpers";
import { revalidatePublicSite } from "@/lib/utils/revalidate";

export async function GET() {
  return withAdminGuard(async () => {
    const comments = await getAdminComments();
    return NextResponse.json({ comments });
  });
}

export async function PATCH(req: Request) {
  return withAdminGuard(async () => {
    const raw = await req.json();
    const id = typeof raw?.id === "string" ? raw.id : "";
    const status = raw?.status;
    if (!id || !["approved", "hidden", "pending"].includes(status)) {
      return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
    }

    const db = getAdminDb()!;
    await db.collection("comments").doc(id).update({ status });
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  });
}

export async function DELETE(req: Request) {
  return withAdminGuard(async () => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Thiếu ID bình luận." }, { status: 400 });
    }
    const db = getAdminDb()!;
    await db.collection("comments").doc(id).delete();
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  });
}
