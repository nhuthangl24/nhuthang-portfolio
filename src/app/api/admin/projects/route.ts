import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { getAdminProjects } from "@/services/firestore";
import { projectLabSchema } from "@/lib/validations/schemas";
import { withAdminGuard } from "@/lib/utils/api-helpers";
import { revalidatePublicSite } from "@/lib/utils/revalidate";

export async function GET() {
  return withAdminGuard(async () => {
    const projects = await getAdminProjects();
    return NextResponse.json({ projects });
  });
}

export async function POST(req: Request) {
  return withAdminGuard(async () => {
    const raw = await req.json();
    const parsed = projectLabSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu lab không hợp lệ." },
        { status: 400 }
      );
    }

    const db = getAdminDb()!;
    const dup = await db
      .collection("projects")
      .where("slug", "==", parsed.data.slug)
      .limit(1)
      .get();
    if (!dup.empty) {
      return NextResponse.json(
        { error: "Đường dẫn (slug) đã tồn tại." },
        { status: 409 }
      );
    }

    const now = new Date().toISOString();
    const docData = {
      ...parsed.data,
      publishedAt: parsed.data.status === "published" ? now : null,
      createdAt: now,
      updatedAt: now,
    };

    const ref = await db.collection("projects").add(docData);
    revalidatePublicSite();
    return NextResponse.json({ ok: true, id: ref.id, project: { id: ref.id, ...docData } });
  });
}
