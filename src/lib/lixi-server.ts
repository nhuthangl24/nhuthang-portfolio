import crypto from "node:crypto";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import type {
  LixiCampaign,
  LixiClaim,
  LixiDrawMode,
  LixiEnvelopeSlot,
  LixiTierConfig,
  PublicLixiCampaign,
  PublicLixiClaim,
} from "@/types/portfolio";

export interface LixiFortune {
  seal: string;
  sealReading: string;
  fortuneText: string;
}

export const LIXI_FORTUNES: readonly LixiFortune[] = [
  {
    seal: "福",
    sealReading: "Đắc Phúc",
    fortuneText:
      "100% Uptime niềm vui, 0% Packet Loss bình yên — chúc mọi kết nối quý giá trong năm mới luôn thông suốt!",
  },
  {
    seal: "禄",
    sealReading: "Tài Lộc",
    fortuneText:
      "Công việc thuận buồm xuôi gió, làm đúng việc mình thích, ca trực nào cũng xanh đèn và lộc về đầy túi.",
  },
  {
    seal: "安",
    sealReading: "Bình An",
    fortuneText:
      "Chúc cậu năm mới lòng nhẹ tênh như nắng sớm, đi qua ngày mưa hay ngày nắng đều giữ được sự dịu dàng.",
  },
  {
    seal: "胜",
    sealReading: "Chiến Thắng",
    fortuneText:
      "Đủ bền bỉ để học thêm điều mới, chinh phục mọi mục tiêu đã đặt ra và thắng được sự chần chừ của chính mình.",
  },
  {
    seal: "春",
    sealReading: "Như Ý",
    fortuneText:
      "Năm mới gặp đúng người, nở đúng mùa, có thêm thật nhiều câu chuyện đáng nhớ và kỷ niệm thật xinh.",
  },
  {
    seal: "喜",
    sealReading: "Hỷ Lạc",
    fortuneText:
      "Chuyện cũ khép lại nhẹ nhàng, năm mới ít nghĩ ngợi hơn, cười nhiều hơn và từ từ tốt lên mỗi ngày nhé!",
  },
  {
    seal: "顺",
    sealReading: "Thuận Lợi",
    fortuneText:
      "Mọi dự định đầu năm đều hội tụ nhanh như OSPF, đường lớn hanh thông, quý nhân đồng hành.",
  },
  {
    seal: "发",
    sealReading: "Phát Đạt",
    fortuneText:
      "Khởi đầu rực rỡ, sức khỏe dồi dào, tài chính rủng rỉnh và luôn tràn đầy năng lượng tích cực.",
  },
];

export function pickRandomFortune(): LixiFortune {
  const idx = crypto.randomInt(0, LIXI_FORTUNES.length);
  return LIXI_FORTUNES[idx];
}

export function normalizeCampaignCode(raw: string): string {
  const cleaned = raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  if (cleaned.length >= 2) return cleaned;

  const suffix = crypto.randomBytes(3).toString("hex");
  return `loc-xuan-${suffix}`;
}

export function shuffleEnvelopes<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = crypto.randomInt(0, i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

/**
 * Generates `totalSlots` random multiples of 1,000 VND between [minAmount, maxAmount]
 * whose sum equals `totalBudget` (rounded to 1,000 VND).
 */
export function generateRandomEnvelopes(
  totalBudget: number,
  totalSlots: number,
  minAmount: number,
  maxAmount: number
): {
  envelopes: LixiEnvelopeSlot[];
  normalizedBudget: number;
  normalizedMin: number;
  normalizedMax: number;
} {
  const slots = Math.max(1, Math.floor(totalSlots));
  const minU = Math.max(1, Math.round(minAmount / 1000));
  const maxU = Math.max(minU, Math.round(maxAmount / 1000));
  const budgetU = Math.round(totalBudget / 1000);

  if (budgetU < minU * slots) {
    throw new Error(
      `Tổng quỹ (${(budgetU * 1000).toLocaleString("vi-VN")}đ) nhỏ hơn mức tối thiểu cho ${slots} bao (${(
        minU *
        slots *
        1000
      ).toLocaleString("vi-VN")}đ).`
    );
  }
  if (budgetU > maxU * slots) {
    throw new Error(
      `Tổng quỹ (${(budgetU * 1000).toLocaleString("vi-VN")}đ) vượt quá mức tối đa cho ${slots} bao (${(
        maxU *
        slots *
        1000
      ).toLocaleString("vi-VN")}đ).`
    );
  }

  const units = new Array<number>(slots).fill(minU);
  let rem = budgetU - minU * slots;
  const capPerSlot = maxU - minU;

  // Fair double-mean random allocation with strict upper-bound feasibility
  for (let i = 0; i < slots - 1 && rem > 0; i += 1) {
    const slotsLeftAfter = slots - 1 - i;
    const maxRestCapacity = slotsLeftAfter * capPerSlot;
    const low = Math.max(0, rem - maxRestCapacity);
    const avgDouble = Math.ceil((rem / (slots - i)) * 2);
    const high = Math.min(capPerSlot, rem, Math.max(low, avgDouble));
    const add = high > low ? crypto.randomInt(low, high + 1) : low;
    units[i] += add;
    rem -= add;
  }

  if (rem > 0) {
    // Distribute remainder across last slot (and spill if needed)
    for (let i = slots - 1; i >= 0 && rem > 0; i -= 1) {
      const room = maxU - units[i];
      const add = Math.min(room, rem);
      units[i] += add;
      rem -= add;
    }
  }

  const envelopes = shuffleEnvelopes(
    units.map((u) => ({
      amount: u * 1000,
    }))
  );

  return {
    envelopes,
    normalizedBudget: budgetU * 1000,
    normalizedMin: minU * 1000,
    normalizedMax: maxU * 1000,
  };
}

export function buildCampaignEnvelopes(input: {
  mode: LixiDrawMode;
  totalSlots: number;
  totalBudget: number;
  minAmount: number;
  maxAmount: number;
  fixedAmount: number;
  tiers: LixiTierConfig[];
}): {
  envelopes: LixiEnvelopeSlot[];
  totalSlots: number;
  totalBudget: number;
  minAmount?: number;
  maxAmount?: number;
  fixedAmount?: number;
  tiers?: LixiTierConfig[];
} {
  if (input.mode === "fixed") {
    const slots = Math.max(1, Math.min(200, Math.floor(input.totalSlots)));
    const fixed = Math.max(0, Math.round(input.fixedAmount / 1000) * 1000);
    const envelopes: LixiEnvelopeSlot[] = Array.from({ length: slots }, () => ({
      amount: fixed,
    }));
    return {
      envelopes,
      totalSlots: slots,
      totalBudget: fixed * slots,
      fixedAmount: fixed,
    };
  }

  if (input.mode === "tiered") {
    if (!input.tiers || input.tiers.length === 0) {
      throw new Error("Vui lòng thêm ít nhất 1 hạng giải cho chế độ Jackpot.");
    }
    const cleanTiers: LixiTierConfig[] = input.tiers.map((t) => ({
      label: t.label.trim(),
      amount: Math.max(0, Math.round(t.amount / 1000) * 1000),
      count: Math.max(1, Math.floor(t.count)),
    }));
    const totalSlots = cleanTiers.reduce((acc, t) => acc + t.count, 0);
    if (totalSlots > 200) {
      throw new Error("Tổng số bao lì xì tối đa là 200 bao mỗi đợt.");
    }
    const rawSlots: LixiEnvelopeSlot[] = [];
    for (const tier of cleanTiers) {
      for (let i = 0; i < tier.count; i += 1) {
        rawSlots.push({
          amount: tier.amount,
          tierLabel: tier.label,
        });
      }
    }
    const totalBudget = cleanTiers.reduce((acc, t) => acc + t.amount * t.count, 0);
    return {
      envelopes: shuffleEnvelopes(rawSlots),
      totalSlots,
      totalBudget,
      tiers: cleanTiers,
    };
  }

  // mode === "random"
  const { envelopes, normalizedBudget, normalizedMin, normalizedMax } =
    generateRandomEnvelopes(
      input.totalBudget,
      input.totalSlots,
      input.minAmount,
      input.maxAmount
    );

  return {
    envelopes,
    totalSlots: envelopes.length,
    totalBudget: normalizedBudget,
    minAmount: normalizedMin,
    maxAmount: normalizedMax,
  };
}

export function hashIpAddress(ip: string): string {
  return crypto.createHash("sha256").update(`nt-lixi:${ip}`).digest("hex").slice(0, 24);
}

export function getLixiCookieName(campaignId: string): string {
  return `nt_lixi_${campaignId}`;
}

export interface OwnerLixiClaim {
  id: string;
  campaignId: string;
  campaignCode: string;
  recipientName: string;
  amount: number;
  tierLabel?: string;
  seal: string;
  sealReading: string;
  fortuneText: string;
  wishMessage?: string;
  bankCode?: string;
  bankName?: string;
  bankAccount?: string;
  accountHolder?: string;
  paid: boolean;
  paidAt?: string | null;
  createdAt: string;
}

export function toOwnerClaimView(claim: LixiClaim): OwnerLixiClaim {
  return {
    id: claim.id,
    campaignId: claim.campaignId,
    campaignCode: claim.campaignCode,
    recipientName: claim.recipientName,
    amount: claim.amount,
    tierLabel: claim.tierLabel,
    seal: claim.seal,
    sealReading: claim.sealReading,
    fortuneText: claim.fortuneText,
    wishMessage: claim.wishMessage || "",
    bankCode: claim.bankCode || "",
    bankName: claim.bankName || "",
    bankAccount: claim.bankAccount || "",
    accountHolder: claim.accountHolder || "",
    paid: Boolean(claim.paid),
    paidAt: claim.paidAt || null,
    createdAt: claim.createdAt,
  };
}

export function toPublicCampaign(campaign: LixiCampaign): PublicLixiCampaign {
  const remainingCount = Array.isArray(campaign.remainingEnvelopes)
    ? campaign.remainingEnvelopes.length
    : Math.max(0, campaign.totalSlots - campaign.claimedCount);

  return {
    id: campaign.id,
    code: campaign.code,
    title: campaign.title,
    hostMessage: campaign.hostMessage,
    mode: campaign.mode,
    status: remainingCount === 0 && campaign.status === "active" ? "closed" : campaign.status,
    totalSlots: campaign.totalSlots,
    claimedCount: campaign.claimedCount,
    remainingCount,
    requiresPin: Boolean(campaign.accessPin && campaign.accessPin.trim().length > 0),
    pinHint: campaign.pinHint || "",
    startsAt: campaign.startsAt || null,
    expiresAt: campaign.expiresAt || null,
    showLeaderboardAmounts: campaign.showLeaderboardAmounts !== false,
    createdAt: campaign.createdAt,
  };
}

export function toPublicLeaderboard(
  claims: LixiClaim[],
  showAmounts: boolean
): PublicLixiClaim[] {
  const sorted = [...claims].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  let topClaimId: string | null = null;
  if (showAmounts && sorted.length > 0) {
    // Earliest winner of the highest strictly-positive amount gets the Vua Lì Xì crown
    const chronological = [...claims].sort((a, b) =>
      a.createdAt.localeCompare(b.createdAt)
    );
    let bestAmount = 0;
    for (const c of chronological) {
      if (c.amount > bestAmount) {
        bestAmount = c.amount;
        topClaimId = c.id;
      }
    }
  }

  return sorted.map((c) => ({
    id: c.id,
    recipientName: c.recipientName,
    ...(showAmounts ? { amount: c.amount } : {}),
    ...(c.tierLabel ? { tierLabel: c.tierLabel } : {}),
    seal: c.seal || "福",
    ...(c.wishMessage ? { wishMessage: c.wishMessage } : {}),
    paid: Boolean(c.paid),
    ...(topClaimId && c.id === topClaimId ? { isTopWinner: true } : {}),
    createdAt: c.createdAt,
  }));
}

export interface AdminLixiCampaignView extends LixiCampaign {
  paidCount: number;
  bankSubmittedCount: number;
  claims: LixiClaim[];
}

export async function getAdminLixiCampaigns(): Promise<AdminLixiCampaignView[]> {
  if (!isFirebaseAdminConfigured()) return [];
  const db = getAdminDb();
  if (!db) return [];

  const [campSnap, claimsSnap] = await Promise.all([
    db.collection("lixiCampaigns").orderBy("createdAt", "desc").get(),
    db.collection("lixiClaims").get(),
  ]);

  const claimsByCampaign = new Map<string, LixiClaim[]>();
  for (const d of claimsSnap.docs) {
    const claim = { id: d.id, ...(d.data() as Omit<LixiClaim, "id">) } as LixiClaim;
    const arr = claimsByCampaign.get(claim.campaignId) || [];
    arr.push(claim);
    claimsByCampaign.set(claim.campaignId, arr);
  }

  return campSnap.docs.map((doc) => {
    const data = {
      id: doc.id,
      ...(doc.data() as Omit<LixiCampaign, "id">),
    } as LixiCampaign;
    const claims = (claimsByCampaign.get(doc.id) || []).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
    const paidCount = claims.filter((c) => c.paid).length;
    const bankSubmittedCount = claims.filter(
      (c) => Boolean(c.bankAccount && c.bankAccount.trim())
    ).length;
    return {
      ...data,
      paidCount,
      bankSubmittedCount,
      claims,
    };
  });
}

export async function getPublicLixiPageData(
  rawCode: string,
  cookieLookup?: (cookieName: string) => string | undefined
): Promise<{
  campaign: PublicLixiCampaign;
  leaderboard: PublicLixiClaim[];
  myClaim: OwnerLixiClaim | null;
} | null> {
  if (!isFirebaseAdminConfigured()) return null;
  const db = getAdminDb();
  if (!db) return null;

  const code = rawCode.trim().toLowerCase();
  if (!code) return null;

  const snap = await db
    .collection("lixiCampaigns")
    .where("code", "==", code)
    .limit(1)
    .get();

  if (snap.empty) return null;

  const doc = snap.docs[0];
  const campaign = { id: doc.id, ...(doc.data() as Omit<LixiCampaign, "id">) } as LixiCampaign;

  const claimsSnap = await db
    .collection("lixiClaims")
    .where("campaignId", "==", campaign.id)
    .get();

  const claims: LixiClaim[] = claimsSnap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<LixiClaim, "id">),
  }));

  let myClaim: OwnerLixiClaim | null = null;
  if (cookieLookup) {
    const rawCookie = cookieLookup(getLixiCookieName(campaign.id));
    if (rawCookie && rawCookie.includes(":")) {
      const [claimId, secret] = rawCookie.split(":");
      const found = claims.find(
        (c) => c.id === claimId && c.claimSecret && c.claimSecret === secret
      );
      if (found) {
        myClaim = toOwnerClaimView(found);
      }
    }
  }

  return {
    campaign: toPublicCampaign(campaign),
    leaderboard: toPublicLeaderboard(claims, campaign.showLeaderboardAmounts !== false),
    myClaim,
  };
}
