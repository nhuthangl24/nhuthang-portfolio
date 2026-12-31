import crypto from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { checkRateLimit } from "@/lib/utils/api-helpers";
import {
  lixiBankSubmitSchema,
  lixiClaimDrawSchema,
} from "@/lib/validations/schemas";
import {
  getLixiCookieName,
  hashIpAddress,
  pickRandomFortune,
  toOwnerClaimView,
  toPublicCampaign,
  toPublicLeaderboard,
} from "@/lib/lixi-server";
import { VIETQR_BANKS } from "@/lib/vietqr-banks";
import type { LixiCampaign, LixiClaim } from "@/types/portfolio";

function getClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") || "unknown";
}

/**
 * GET: Restore owner's claim in WebViews (Zalo/Messenger) via localStorage claimId + claimSecret,
 * plus fresh campaign + leaderboard state.
 */
export async function GET(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json({ error: "Service unavailable" }, { status: 503 });
  }
  const { code } = await context.params;
  const cleanCode = code.trim().toLowerCase();
  const { searchParams } = new URL(req.url);
  const queryClaimId = searchParams.get("claimId") || "";
  const querySecret = searchParams.get("claimSecret") || "";

  const db = getAdminDb()!;
  const campSnap = await db
    .collection("lixiCampaigns")
    .where("code", "==", cleanCode)
    .limit(1)
    .get();

  if (campSnap.empty) {
    return NextResponse.json({ error: "Không tìm thấy đợt lì xì này." }, { status: 404 });
  }

  const campDoc = campSnap.docs[0];
  const campaign = {
    id: campDoc.id,
    ...(campDoc.data() as Omit<LixiCampaign, "id">),
  } as LixiCampaign;

  const claimsSnap = await db
    .collection("lixiClaims")
    .where("campaignId", "==", campaign.id)
    .get();

  const allClaims: LixiClaim[] = claimsSnap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<LixiClaim, "id">),
  }));

  const cookieStore = await cookies();
  const cookieVal = cookieStore.get(getLixiCookieName(campaign.id))?.value || "";
  const [cookieClaimId, cookieSecret] = cookieVal.includes(":")
    ? cookieVal.split(":")
    : ["", ""];

  const targetId = cookieClaimId || queryClaimId;
  const targetSecret = cookieSecret || querySecret;

  const matched =
    targetId && targetSecret
      ? allClaims.find((c) => c.id === targetId && c.claimSecret === targetSecret)
      : undefined;

  return NextResponse.json({
    campaign: toPublicCampaign(campaign),
    leaderboard: toPublicLeaderboard(
      allClaims,
      campaign.showLeaderboardAmounts !== false
    ),
    myClaim: matched ? toOwnerClaimView(matched) : null,
  });
}

/**
 * POST: Atomically draw 1 red envelope from the campaign pool.
 */
export async function POST(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Hệ thống đang bảo trì, thử lại sau ít phút nha." },
      { status: 503 }
    );
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(`lixi_draw:${ip}`, 15, 60_000)) {
    return NextResponse.json(
      { error: "Cậu thao tác hơi nhanh rồi, chờ vài giây rồi thử lại nha!" },
      { status: 429 }
    );
  }

  const { code } = await context.params;
  const cleanCode = code.trim().toLowerCase();

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const parsed = lixiClaimDrawSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Vui lòng nhập tên của cậu nha." },
      { status: 400 }
    );
  }

  const db = getAdminDb()!;
  const campQuery = await db
    .collection("lixiCampaigns")
    .where("code", "==", cleanCode)
    .limit(1)
    .get();

  if (campQuery.empty) {
    return NextResponse.json(
      { error: "Không tìm thấy phong bao lì xì này." },
      { status: 404 }
    );
  }

  const campRef = campQuery.docs[0].ref;
  const campaignId = campQuery.docs[0].id;
  const cookieStore = await cookies();
  const cookieName = getLixiCookieName(campaignId);
  const existingCookie = cookieStore.get(cookieName)?.value || "";
  const [cookieClaimId, cookieSecret] = existingCookie.includes(":")
    ? existingCookie.split(":")
    : ["", ""];

  const fortune = pickRandomFortune();
  const ipHash = hashIpAddress(ip);
  const nowIso = new Date().toISOString();
  const nowMs = Date.now();

  type TxResult =
    | { kind: "already"; claim: LixiClaim; secret: string }
    | { kind: "created"; claim: LixiClaim; secret: string }
    | { kind: "error"; status: number; message: string };

  const txResult: TxResult = await db.runTransaction(async (tx) => {
    const [campDoc, existingClaimsSnap] = await Promise.all([
      tx.get(campRef),
      tx.get(db.collection("lixiClaims").where("campaignId", "==", campaignId)),
    ]);

    if (!campDoc.exists) {
      return { kind: "error", status: 404, message: "Đợt lì xì không tồn tại." };
    }

    const campaign = {
      id: campDoc.id,
      ...(campDoc.data() as Omit<LixiCampaign, "id">),
    } as LixiCampaign;

    const existingClaims: LixiClaim[] = existingClaimsSnap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<LixiClaim, "id">),
    }));

    // 1. If user already has a valid claim cookie, return their existing envelope idempotently
    if (cookieClaimId && cookieSecret) {
      const owned = existingClaims.find(
        (c) => c.id === cookieClaimId && c.claimSecret === cookieSecret
      );
      if (owned) {
        return { kind: "already", claim: owned, secret: cookieSecret };
      }
    }

    // 2. Check deviceToken anti-double-claim
    const cleanDeviceToken = parsed.data.deviceToken.trim();
    if (cleanDeviceToken.length >= 12) {
      const dupDevice = existingClaims.find(
        (c) => c.deviceToken && c.deviceToken === cleanDeviceToken
      );
      if (dupDevice) {
        return {
          kind: "error",
          status: 409,
          message: "Thiết bị này đã bóc một phong bao trong đợt này rồi nha!",
        };
      }
    }

    // 3. Validate campaign status & schedule
    if (campaign.status === "paused") {
      return {
        kind: "error",
        status: 403,
        message: "Đợt lì xì đang tạm dừng phát. Chờ chủ xị mở lại nha!",
      };
    }

    if (campaign.startsAt) {
      const startMs = new Date(campaign.startsAt).getTime();
      if (Number.isFinite(startMs) && nowMs < startMs) {
        return {
          kind: "error",
          status: 403,
          message: "Chưa tới giờ mở bao lì xì đâu, chờ đồng hồ đếm ngược về 0 nha!",
        };
      }
    }

    if (campaign.expiresAt) {
      const expMs = new Date(campaign.expiresAt).getTime();
      if (Number.isFinite(expMs) && nowMs > expMs) {
        return {
          kind: "error",
          status: 410,
          message: "Đợt lì xì này đã khép lại rồi. Hẹn cậu dịp sau nha!",
        };
      }
    }

    // 4. Validate optional PIN / secret answer (case-insensitive)
    const requiredPin = (campaign.accessPin || "").trim();
    if (requiredPin.length > 0) {
      const givenPin = parsed.data.pin.trim();
      if (givenPin.toLowerCase() !== requiredPin.toLowerCase()) {
        return {
          kind: "error",
          status: 403,
          message: "Mã mở bao chưa đúng rồi, kiểm tra lại gợi ý của Thắng nha!",
        };
      }
    }

    // 5. Pop 1 envelope from pre-shuffled pool
    const pool = Array.isArray(campaign.remainingEnvelopes)
      ? [...campaign.remainingEnvelopes]
      : [];

    if (campaign.status === "closed" || pool.length === 0) {
      return {
        kind: "error",
        status: 410,
        message: "Chậm tay mất rồi! Phong bao cuối cùng vừa có người bóc xong.",
      };
    }

    const popped = pool.shift()!;
    const claimRef = db.collection("lixiClaims").doc();
    const claimSecret = crypto.randomUUID();

    const newClaimData: Omit<LixiClaim, "id"> = {
      campaignId: campaign.id,
      campaignCode: campaign.code,
      recipientName: parsed.data.recipientName.trim(),
      amount: popped.amount,
      ...(popped.tierLabel ? { tierLabel: popped.tierLabel } : {}),
      seal: fortune.seal,
      sealReading: fortune.sealReading,
      fortuneText: fortune.fortuneText,
      wishMessage: "",
      bankCode: "",
      bankName: "",
      bankAccount: "",
      accountHolder: "",
      // Zero-amount wish-only slots need no bank transfer
      paid: popped.amount <= 0,
      paidAt: popped.amount <= 0 ? nowIso : null,
      deviceToken: cleanDeviceToken,
      ipHash,
      claimSecret,
      createdAt: nowIso,
    };

    tx.set(claimRef, newClaimData);
    tx.update(campRef, {
      remainingEnvelopes: pool,
      claimedCount: (campaign.claimedCount || 0) + 1,
      claimedAmount: (campaign.claimedAmount || 0) + popped.amount,
      status: pool.length === 0 ? "closed" : campaign.status,
      updatedAt: nowIso,
    });

    return {
      kind: "created",
      claim: { id: claimRef.id, ...newClaimData },
      secret: claimSecret,
    };
  });

  if (txResult.kind === "error") {
    return NextResponse.json(
      { error: txResult.message },
      { status: txResult.status }
    );
  }

  // Fetch updated state for immediate UI refresh
  const [freshCampDoc, freshClaimsSnap] = await Promise.all([
    campRef.get(),
    db.collection("lixiClaims").where("campaignId", "==", campaignId).get(),
  ]);

  const freshCampaign = {
    id: freshCampDoc.id,
    ...(freshCampDoc.data() as Omit<LixiCampaign, "id">),
  } as LixiCampaign;

  const freshClaims: LixiClaim[] = freshClaimsSnap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<LixiClaim, "id">),
  }));

  const res = NextResponse.json({
    ok: true,
    alreadyClaimed: txResult.kind === "already",
    claim: toOwnerClaimView(txResult.claim),
    claimSecret: txResult.secret,
    campaign: toPublicCampaign(freshCampaign),
    leaderboard: toPublicLeaderboard(
      freshClaims,
      freshCampaign.showLeaderboardAmounts !== false
    ),
  });

  res.cookies.set(cookieName, `${txResult.claim.id}:${txResult.secret}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 60, // 60 days
    path: "/",
  });

  return res;
}

/**
 * PATCH: Recipient submits or updates their Bank/MoMo account & New Year message to Thắng.
 */
export async function PATCH(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Hệ thống đang bảo trì." },
      { status: 503 }
    );
  }

  const ip = getClientIp(req);
  if (!checkRateLimit(`lixi_bank:${ip}`, 20, 60_000)) {
    return NextResponse.json(
      { error: "Thao tác quá nhanh, vui lòng thử lại sau giây lát." },
      { status: 429 }
    );
  }

  const { code } = await context.params;
  const cleanCode = code.trim().toLowerCase();

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }

  const parsed = lixiBankSubmitSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Thông tin chưa hợp lệ." },
      { status: 400 }
    );
  }

  const db = getAdminDb()!;
  const claimRef = db.collection("lixiClaims").doc(parsed.data.claimId);
  const claimDoc = await claimRef.get();
  if (!claimDoc.exists) {
    return NextResponse.json(
      { error: "Không tìm thấy phong bao đã nhận." },
      { status: 404 }
    );
  }

  const claim = {
    id: claimDoc.id,
    ...(claimDoc.data() as Omit<LixiClaim, "id">),
  } as LixiClaim;

  if (claim.campaignCode !== cleanCode) {
    return NextResponse.json({ error: "Mã đợt lì xì không khớp." }, { status: 400 });
  }

  const cookieStore = await cookies();
  const cookieVal = cookieStore.get(getLixiCookieName(claim.campaignId))?.value || "";
  const [cookieClaimId, cookieSecret] = cookieVal.includes(":")
    ? cookieVal.split(":")
    : ["", ""];

  const secretMatchesCookie =
    cookieClaimId === claim.id && cookieSecret === claim.claimSecret;
  const secretMatchesBody =
    Boolean(parsed.data.claimSecret) &&
    parsed.data.claimSecret === claim.claimSecret;

  if (!secretMatchesCookie && !secretMatchesBody) {
    return NextResponse.json(
      { error: "Không xác thực được quyền cập nhật phong bao này." },
      { status: 403 }
    );
  }

  if (claim.amount > 0 && claim.paid) {
    // Still allow updating wishMessage even after paid, but lock bank account after paid to avoid confusion
    const wishOnly = parsed.data.wishMessage.trim();
    await claimRef.update({ wishMessage: wishOnly });
    const updatedClaim: LixiClaim = { ...claim, wishMessage: wishOnly };
    return NextResponse.json({
      ok: true,
      claim: toOwnerClaimView(updatedClaim),
    });
  }

  const bankObj = VIETQR_BANKS.find((b) => b.code === parsed.data.bankCode);
  const bankCode = bankObj ? bankObj.code : parsed.data.bankCode.trim().toUpperCase();
  const bankName = bankObj ? bankObj.shortName : bankCode;
  const bankAccount = parsed.data.bankAccount.replace(/\s+/g, "").trim();
  const accountHolder = parsed.data.accountHolder.trim().toUpperCase();
  const wishMessage = parsed.data.wishMessage.trim();

  if (claim.amount > 0 && (!bankCode || !bankAccount)) {
    return NextResponse.json(
      { error: "Vui lòng chọn ngân hàng / ví MoMo và nhập số tài khoản để nhận lộc nha!" },
      { status: 400 }
    );
  }

  await claimRef.update({
    bankCode,
    bankName,
    bankAccount,
    accountHolder,
    wishMessage,
  });

  // Also return refreshed leaderboard so recipient sees their wish appear right away
  const [campDoc, allClaimsSnap] = await Promise.all([
    db.collection("lixiCampaigns").doc(claim.campaignId).get(),
    db.collection("lixiClaims").where("campaignId", "==", claim.campaignId).get(),
  ]);

  const showAmounts = campDoc.data()?.showLeaderboardAmounts !== false;
  const allClaims: LixiClaim[] = allClaimsSnap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<LixiClaim, "id">),
  }));

  const updatedClaim: LixiClaim = {
    ...claim,
    bankCode,
    bankName,
    bankAccount,
    accountHolder,
    wishMessage,
  };

  return NextResponse.json({
    ok: true,
    claim: toOwnerClaimView(updatedClaim),
    leaderboard: toPublicLeaderboard(allClaims, showAmounts),
  });
}
