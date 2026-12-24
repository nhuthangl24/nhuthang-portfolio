import { cookies } from "next/headers";
import { getAdminAuth, getAdminDb, isFirebaseAdminConfigured } from "@/lib/firebase/admin";

export const ADMIN_SESSION_COOKIE = "nt_admin_session";
const SESSION_MAX_AGE_MS = 5 * 24 * 60 * 60 * 1000; // 5 days

export interface AdminUser {
  uid: string;
  email: string;
}

function getAllowedEmails(): string[] {
  const raw = process.env.ADMIN_ALLOWED_EMAILS || "";
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export async function isAuthorizedAdmin(uid: string, email?: string, customAdminClaim?: boolean): Promise<boolean> {
  if (customAdminClaim === true) return true;

  const allowedEmails = getAllowedEmails();
  if (email && allowedEmails.includes(email.toLowerCase())) {
    return true;
  }

  const db = getAdminDb();
  if (!db) return false;
  const adminDoc = await db.collection("admins").doc(uid).get();
  return adminDoc.exists && adminDoc.data()?.active !== false;
}

export async function createAdminSessionFromIdToken(idToken: string): Promise<{
  sessionCookie: string;
  user: AdminUser;
}> {
  const auth = getAdminAuth();
  if (!auth) {
    throw new Error("Firebase Admin chưa được cấu hình.");
  }

  const decoded = await auth.verifyIdToken(idToken, true);
  const authorized = await isAuthorizedAdmin(
    decoded.uid,
    decoded.email,
    decoded.admin === true
  );

  if (!authorized) {
    throw new Error("Tài khoản không có quyền quản trị.");
  }

  const sessionCookie = await auth.createSessionCookie(idToken, {
    expiresIn: SESSION_MAX_AGE_MS,
  });

  return {
    sessionCookie,
    user: {
      uid: decoded.uid,
      email: decoded.email || "",
    },
  };
}

export async function getAdminSession(): Promise<AdminUser | null> {
  if (!isFirebaseAdminConfigured()) return null;

  try {
    const auth = getAdminAuth();
    if (!auth) return null;

    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    if (!sessionCookie) return null;

    const decoded = await auth.verifySessionCookie(sessionCookie, true);
    const authorized = await isAuthorizedAdmin(
      decoded.uid,
      decoded.email,
      decoded.admin === true
    );
    if (!authorized) return null;

    return {
      uid: decoded.uid,
      email: decoded.email || "",
    };
  } catch {
    return null;
  }
}

export async function requireAdminApi(): Promise<AdminUser> {
  const user = await getAdminSession();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}
