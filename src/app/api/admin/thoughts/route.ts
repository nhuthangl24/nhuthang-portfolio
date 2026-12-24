import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { getAdminThoughts } from "@/services/firestore";
import { thoughtNoteSchema } from "@/lib/validations/schemas";
import { withAdminGuard } from "@/lib/utils/api-helpers";
import { revalidatePublicSite } from "@/lib/utils/revalidate";

export async function GET() {
  return withAdminGuard(async () => {
    const thoughts = await getAdminThoughts();
    return NextResponse.json({ thoughts });
  });
}

export async function POST(req: Request) {
  return withAdminGuard(async () => {
    const raw = await req.json();
    const parsed = thoughtNoteSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Nội dung không hợp lệ." },
        { status: 400 }
      );
    }

    const db = getAdminDb()!;
    const now = new Date().toISOString();
    const docData = {
      ...parsed.data,
      publishedAt: parsed.data.status === "published" ? now : null,
      createdAt: now,
      updatedAt: now,
    };

    const ref = await db.collection("thoughts").add(docData);
    revalidatePublicSite();
    return NextResponse.json({ ok: true, id: ref.id, thought: { id: ref.id, ...docData } });
  });
}
