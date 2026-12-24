import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin-session";
import { isFirebaseAdminConfigured } from "@/lib/firebase/admin";

export async function withAdminGuard(
  handler: () => Promise<NextResponse>
): Promise<NextResponse> {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Firebase Admin SDK chưa được cấu hình." },
      { status: 503 }
    );
  }
  try {
    await requireAdminApi();
    return await handler();
  } catch (err) {
    if (err instanceof Error && err.message === "UNAUTHORIZED") {
      return NextResponse.json(
        { error: "Bạn cần đăng nhập quản trị để thực hiện thao tác này." },
        { status: 401 }
      );
    }
    const msg = err instanceof Error ? err.message : "Đã có lỗi xảy ra.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

// Simple in-memory rate limiter for public endpoints (per IP)
const rateMap = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(key: string, maxRequests = 10, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = rateMap.get(key);
  if (!entry || now > entry.resetAt) {
    rateMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= maxRequests) {
    return false;
  }
  entry.count += 1;
  return true;
}
