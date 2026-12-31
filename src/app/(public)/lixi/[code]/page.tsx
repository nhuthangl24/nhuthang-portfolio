import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getPublicLixiPageData } from "@/lib/lixi-server";
import { LixiClaimClient } from "@/components/public/LixiClaimClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const data = await getPublicLixiPageData(code);
  if (!data) {
    return {
      title: "Phong bao lì xì không tồn tại · nhuthang.me",
    };
  }

  const { campaign } = data;
  const title = `🧧 ${campaign.title} — Lì xì đầu năm từ Như Thắng`;
  const description = `${campaign.hostMessage} (Còn ${campaign.remainingCount}/${campaign.totalSlots} phong bao đang mở!)`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function PublicLixiPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const cookieStore = await cookies();
  const data = await getPublicLixiPageData(
    code,
    (cookieName) => cookieStore.get(cookieName)?.value
  );

  if (!data) {
    notFound();
  }

  return (
    <LixiClaimClient
      initialCampaign={data.campaign}
      initialLeaderboard={data.leaderboard}
      initialMyClaim={data.myClaim}
    />
  );
}
