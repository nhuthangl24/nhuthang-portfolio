import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase/admin";
import { withAdminGuard } from "@/lib/utils/api-helpers";
import { lixiCampaignCreateSchema } from "@/lib/validations/schemas";
import {
  buildCampaignEnvelopes,
  getAdminLixiCampaigns,
  normalizeCampaignCode,
} from "@/lib/lixi-server";
import type { LixiCampaign } from "@/types/portfolio";

export async function GET() {
  return withAdminGuard(async () => {
    const campaigns = await getAdminLixiCampaigns();
    return NextResponse.json({ campaigns });
  });
}

export async function POST(req: Request) {
  return withAdminGuard(async () => {
    const raw = await req.json();
    const parsed = lixiCampaignCreateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ||
            "Thông tin đợt lì xì chưa hợp lệ.",
        },
        { status: 400 }
      );
    }

    const db = getAdminDb()!;
    const input = parsed.data;

    let code = normalizeCampaignCode(input.code || "");
    const existingSnap = await db
      .collection("lixiCampaigns")
      .where("code", "==", code)
      .limit(1)
      .get();

    if (!existingSnap.empty) {
      if (input.code && input.code.trim()) {
        return NextResponse.json(
          { error: `Mã link "${code}" đã tồn tại. Hãy chọn mã khác nha!` },
          { status: 409 }
        );
      }
      code = normalizeCampaignCode("");
    }

    let generated;
    try {
      generated = buildCampaignEnvelopes({
        mode: input.mode,
        totalSlots: input.totalSlots,
        totalBudget: input.totalBudget,
        minAmount: input.minAmount,
        maxAmount: input.maxAmount,
        fixedAmount: input.fixedAmount,
        tiers: input.tiers,
      });
    } catch (err) {
      return NextResponse.json(
        {
          error:
            err instanceof Error
              ? err.message
              : "Không thể chia quỹ lì xì với thông số này.",
        },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const campaignData: Omit<LixiCampaign, "id"> = {
      code,
      title: input.title,
      hostMessage:
        input.hostMessage.trim() ||
        "Chúc cậu năm mới vạn sự bình an, công việc hanh thông và luôn nhiều niềm vui!",
      mode: input.mode,
      status: "active",
      totalSlots: generated.totalSlots,
      claimedCount: 0,
      totalBudget: generated.totalBudget,
      claimedAmount: 0,
      ...(generated.minAmount !== undefined ? { minAmount: generated.minAmount } : {}),
      ...(generated.maxAmount !== undefined ? { maxAmount: generated.maxAmount } : {}),
      ...(generated.fixedAmount !== undefined
        ? { fixedAmount: generated.fixedAmount }
        : {}),
      ...(generated.tiers ? { tiers: generated.tiers } : {}),
      remainingEnvelopes: generated.envelopes,
      accessPin: input.accessPin.trim(),
      pinHint: input.pinHint.trim(),
      startsAt: input.startsAt || null,
      expiresAt: input.expiresAt || null,
      showLeaderboardAmounts: input.showLeaderboardAmounts !== false,
      createdAt: now,
      updatedAt: now,
    };

    const ref = await db.collection("lixiCampaigns").add(campaignData);

    return NextResponse.json({
      ok: true,
      campaign: {
        id: ref.id,
        ...campaignData,
        paidCount: 0,
        bankSubmittedCount: 0,
        claims: [],
      },
    });
  });
}
