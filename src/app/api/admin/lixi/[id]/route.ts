import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { withAdminGuard } from "@/lib/utils/api-helpers";
import type { LixiCampaignStatus } from "@/types/portfolio";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  return withAdminGuard(async () => {
    const { id } = await context.params;
    const body = (await req.json()) as {
      action?: "toggle_claim_paid" | "update_campaign";
      claimId?: string;
      paid?: boolean;
      status?: LixiCampaignStatus;
      showLeaderboardAmounts?: boolean;
      hostMessage?: string;
      accessPin?: string;
      pinHint?: string;
    };

    const db = getAdminDb()!;
    const now = new Date().toISOString();

    if (body.action === "toggle_claim_paid" && body.claimId) {
      const claimRef = db.collection("lixiClaims").doc(body.claimId);
      const claimSnap = await claimRef.get();
      if (!claimSnap.exists || claimSnap.data()?.campaignId !== id) {
        return NextResponse.json(
          { error: "Không tìm thấy lượt nhận lì xì này." },
          { status: 404 }
        );
      }

      const nextPaid = Boolean(body.paid);
      await claimRef.update({
        paid: nextPaid,
        paidAt: nextPaid ? now : null,
      });

      return NextResponse.json({ ok: true, paid: nextPaid, paidAt: nextPaid ? now : null });
    }

    // Update campaign settings / status
    const campRef = db.collection("lixiCampaigns").doc(id);
    const campSnap = await campRef.get();
    if (!campSnap.exists) {
      return NextResponse.json(
        { error: "Không tìm thấy đợt lì xì." },
        { status: 404 }
      );
    }

    const updates: Record<string, unknown> = { updatedAt: now };
    if (body.status && ["active", "paused", "closed"].includes(body.status)) {
      updates.status = body.status;
    }
    if (typeof body.showLeaderboardAmounts === "boolean") {
      updates.showLeaderboardAmounts = body.showLeaderboardAmounts;
    }
    if (typeof body.hostMessage === "string") {
      updates.hostMessage = body.hostMessage.trim().slice(0, 400);
    }
    if (typeof body.accessPin === "string") {
      updates.accessPin = body.accessPin.trim().slice(0, 40);
    }
    if (typeof body.pinHint === "string") {
      updates.pinHint = body.pinHint.trim().slice(0, 120);
    }

    await campRef.update(updates);
    return NextResponse.json({ ok: true, updates });
  });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  return withAdminGuard(async () => {
    const { id } = await context.params;
    const db = getAdminDb()!;

    const claimsSnap = await db
      .collection("lixiClaims")
      .where("campaignId", "==", id)
      .get();

    const batch = db.batch();
    for (const d of claimsSnap.docs) {
      batch.delete(d.ref);
    }
    batch.delete(db.collection("lixiCampaigns").doc(id));
    await batch.commit();

    return NextResponse.json({ ok: true });
  });
}
