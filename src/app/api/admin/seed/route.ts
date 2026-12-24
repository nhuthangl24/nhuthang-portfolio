import { NextResponse } from "next/server";
import { seedInitialContentIfEmpty } from "@/lib/firebase/seed";
import { withAdminGuard } from "@/lib/utils/api-helpers";
import { revalidatePublicSite } from "@/lib/utils/revalidate";

export async function POST() {
  return withAdminGuard(async () => {
    const result = await seedInitialContentIfEmpty();
    revalidatePublicSite();
    return NextResponse.json(result);
  });
}
