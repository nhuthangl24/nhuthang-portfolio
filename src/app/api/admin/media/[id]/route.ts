import { NextResponse } from "next/server";
import { getAdminDb, getAdminStorage } from "@/lib/firebase/admin";
import { deleteFromGitHubMedia } from "@/lib/github-media";
import { withAdminGuard } from "@/lib/utils/api-helpers";
import { revalidatePublicSite } from "@/lib/utils/revalidate";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  return withAdminGuard(async () => {
    const { id } = await context.params;
    const db = getAdminDb()!;
    const body = (await req.json()) as { caption?: string };
    const caption = String(body.caption || "").trim().slice(0, 120);

    const docRef = db.collection("media").doc(id);
    const snap = await docRef.get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Không tìm thấy tệp." }, { status: 404 });
    }

    await docRef.update({ caption });
    revalidatePublicSite();
    return NextResponse.json({ ok: true, caption });
  });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  return withAdminGuard(async () => {
    const { id } = await context.params;
    const db = getAdminDb()!;
    const storage = getAdminStorage();

    const docRef = db.collection("media").doc(id);
    const snap = await docRef.get();
    if (!snap.exists) {
      return NextResponse.json({ error: "Không tìm thấy tệp." }, { status: 404 });
    }

    const data = snap.data()!;
    const path = String(data.storagePath || "");
    if (path.startsWith("gh:")) {
      await deleteFromGitHubMedia(path);
    } else if (storage && path && path !== "firestore-inline" && path !== "external-url") {
      await storage
        .bucket()
        .file(path)
        .delete({ ignoreNotFound: true })
        .catch(() => null);
    }

    await docRef.delete();
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  });
}
