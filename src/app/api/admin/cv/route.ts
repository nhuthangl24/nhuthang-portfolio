import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { getCvData } from "@/services/firestore";
import {
  educationSchema,
  experienceSchema,
  profileUpdateSchema,
} from "@/lib/validations/schemas";
import { withAdminGuard } from "@/lib/utils/api-helpers";
import { revalidatePublicSite } from "@/lib/utils/revalidate";

export async function GET() {
  return withAdminGuard(async () => {
    const data = await getCvData(true);
    return NextResponse.json(data);
  });
}

export async function PUT(req: Request) {
  return withAdminGuard(async () => {
    const raw = await req.json();
    const db = getAdminDb()!;

    if (raw.section === "profile") {
      const parsed = profileUpdateSchema.safeParse(raw.data);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Thông tin hồ sơ không hợp lệ." },
          { status: 400 }
        );
      }
      await db
        .collection("portfolio")
        .doc("main")
        .set({ ...parsed.data, updatedAt: new Date().toISOString() }, { merge: true });
      revalidatePublicSite();
      return NextResponse.json({ ok: true });
    }

    if (raw.section === "skills_certs") {
      const batch = db.batch();
      const existingSkills = await db.collection("skills").get();
      existingSkills.docs.forEach((d) => batch.delete(d.ref));

      const skills = Array.isArray(raw.skills) ? raw.skills : [];
      skills.forEach((s: { category: string; items: string[] }, idx: number) => {
        if (s.category && Array.isArray(s.items) && s.items.length > 0) {
          batch.set(db.collection("skills").doc(), {
            category: String(s.category).trim(),
            items: s.items.map((i) => String(i).trim()).filter(Boolean),
            order: idx + 1,
          });
        }
      });

      const existingCerts = await db.collection("certifications").get();
      existingCerts.docs.forEach((d) => batch.delete(d.ref));

      const certs = Array.isArray(raw.certifications) ? raw.certifications : [];
      certs.forEach((c: { name: string; issuer?: string; year?: string }, idx: number) => {
        if (c.name) {
          batch.set(db.collection("certifications").doc(), {
            name: String(c.name).trim(),
            issuer: String(c.issuer || "").trim(),
            year: String(c.year || "").trim(),
            order: idx + 1,
          });
        }
      });

      await batch.commit();
      revalidatePublicSite();
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Section không hợp lệ." }, { status: 400 });
  });
}

export async function POST(req: Request) {
  return withAdminGuard(async () => {
    const raw = await req.json();
    const db = getAdminDb()!;

    if (raw.type === "experience") {
      const parsed = experienceSchema.safeParse(raw.data);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Dữ liệu kinh nghiệm không hợp lệ." },
          { status: 400 }
        );
      }
      const ref = await db.collection("experiences").add(parsed.data);
      revalidatePublicSite();
      return NextResponse.json({ ok: true, id: ref.id });
    }

    if (raw.type === "education") {
      const parsed = educationSchema.safeParse(raw.data);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message || "Dữ liệu học vấn không hợp lệ." },
          { status: 400 }
        );
      }
      const ref = await db.collection("education").add(parsed.data);
      revalidatePublicSite();
      return NextResponse.json({ ok: true, id: ref.id });
    }

    return NextResponse.json({ error: "Loại mục không hợp lệ." }, { status: 400 });
  });
}

export async function PATCH(req: Request) {
  return withAdminGuard(async () => {
    const raw = await req.json();
    const db = getAdminDb()!;
    const col = raw.type === "education" ? "education" : "experiences";
    if (!raw.id) {
      return NextResponse.json({ error: "Thiếu ID." }, { status: 400 });
    }
    const update: Record<string, unknown> = {};
    if (typeof raw.visible === "boolean") update.visible = raw.visible;
    if (raw.data) Object.assign(update, raw.data);
    await db.collection(col).doc(String(raw.id)).update(update);
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  });
}

export async function DELETE(req: Request) {
  return withAdminGuard(async () => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const type = searchParams.get("type");
    if (!id || (type !== "experience" && type !== "education")) {
      return NextResponse.json({ error: "Thiếu tham số hợp lệ." }, { status: 400 });
    }
    const db = getAdminDb()!;
    await db.collection(type === "education" ? "education" : "experiences").doc(id).delete();
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  });
}
