import { NextResponse } from "next/server";
import { getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";
import { contactCreateSchema } from "@/lib/validations/schemas";
import { checkRateLimit } from "@/lib/utils/api-helpers";

export async function POST(req: Request) {
  if (!isFirebaseAdminConfigured()) {
    return NextResponse.json(
      { error: "Hệ thống chưa được kết nối Firebase." },
      { status: 503 }
    );
  }

  const ip = req.headers.get("x-forwarded-for") || "local";
  if (!checkRateLimit(`contact:${ip}`, 5, 60_000)) {
    return NextResponse.json(
      { error: "Bạn gửi quá nhiều yêu cầu, vui lòng thử lại sau." },
      { status: 429 }
    );
  }

  try {
    const raw = await req.json();
    const parsed = contactCreateSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Thông tin chưa hợp lệ." },
        { status: 400 }
      );
    }

    const db = getAdminDb()!;
    await db.collection("contactMessages").add({
      name: parsed.data.name,
      email: parsed.data.email,
      message: parsed.data.message,
      read: false,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({
      ok: true,
      message: "Đã nhận được lời nhắn của bạn. Mình sẽ phản hồi sớm nhất!",
    });
  } catch {
    return NextResponse.json({ error: "Không thể gửi lời nhắn." }, { status: 500 });
  }
}
