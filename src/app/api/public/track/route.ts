import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { checkRateLimit } from "@/lib/utils/api-helpers";

export async function POST(req: Request) {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json({ ok: true });
  }

  const ip = req.headers.get("x-forwarded-for") || "local";
  if (!checkRateLimit(`track:${ip}`, 30, 60_000)) {
    return NextResponse.json({ ok: true });
  }

  try {
    const body = await req.json();
    const db = getAdminDb()!;
    const summaryRef = db.collection("analytics").doc("summary");

    if (body?.type === "cv_download") {
      await summaryRef.set(
        { cvDownloads: FieldValue.increment(1) },
        { merge: true }
      );
    } else if (body?.type === "post_view" && typeof body.postId === "string") {
      await Promise.all([
        db
          .collection("blogPosts")
          .doc(body.postId)
          .update({ views: FieldValue.increment(1) })
          .catch(() => null),
        summaryRef.set(
          { views7Days: FieldValue.increment(1) },
          { merge: true }
        ),
      ]);
    } else if (body?.type === "page_view") {
      await summaryRef.set(
        { views7Days: FieldValue.increment(1) },
        { merge: true }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: true });
  }
}
