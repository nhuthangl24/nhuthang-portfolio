import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { getSiteSettings } from "@/services/firestore";
import { siteSettingsSchema } from "@/lib/validations/schemas";
import { withAdminGuard } from "@/lib/utils/api-helpers";
import { revalidatePublicSite } from "@/lib/utils/revalidate";

export async function GET() {
  return withAdminGuard(async () => {
    const settings = await getSiteSettings();
    return NextResponse.json({ settings });
  });
}

export async function PUT(req: Request) {
  return withAdminGuard(async () => {
    const raw = await req.json();
    const parsed = siteSettingsSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Cài đặt không hợp lệ." },
        { status: 400 }
      );
    }

    const db = getAdminDb()!;
    const now = new Date().toISOString();
    await db
      .collection("siteSettings")
      .doc("main")
      .set({ ...parsed.data, updatedAt: now }, { merge: true });

    // Keep portfolio displayName/roleTitle/email in sync if provided
    await db
      .collection("portfolio")
      .doc("main")
      .set(
        {
          displayName: parsed.data.displayName,
          roleTitle: parsed.data.roleTitle,
          email: parsed.data.email,
          github: parsed.data.githubUrl,
          linkedin: parsed.data.linkedinUrl,
          updatedAt: now,
        },
        { merge: true }
      );

    revalidatePublicSite();
    return NextResponse.json({ ok: true, settings: { ...parsed.data, updatedAt: now } });
  });
}
