import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { isFirebaseAdminConfigured } = await import("@/lib/firebase/admin");
    if (!isFirebaseAdminConfigured()) {
      return NextResponse.json(
        { error: "Firebase Admin SDK chưa được cấu hình trong biến môi trường." },
        { status: 503 }
      );
    }

    const body = await req.json();
    const idToken = typeof body?.idToken === "string" ? body.idToken : "";
    if (!idToken) {
      return NextResponse.json({ error: "Thiếu token xác thực." }, { status: 400 });
    }

    const { ADMIN_SESSION_COOKIE, createAdminSessionFromIdToken } = await import(
      "@/lib/auth/admin-session"
    );
    const { sessionCookie, user } = await createAdminSessionFromIdToken(idToken);
    const response = NextResponse.json({ ok: true, user });
    response.cookies.set(ADMIN_SESSION_COOKIE, sessionCookie, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 5 * 24 * 60 * 60,
    });
    return response;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const status = message.includes("quyền") ? 403 : 401;
    return NextResponse.json({ error: message }, { status });
  }
}
