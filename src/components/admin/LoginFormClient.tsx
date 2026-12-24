"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { getFirebaseAuth, isFirebaseClientConfigured } from "@/lib/firebase/client";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { useToast } from "@/components/shared/ToastProvider";

export function LoginFormClient() {
  const router = useRouter();
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!isFirebaseClientConfigured()) {
      setErrorMsg(
        "Firebase Client chưa được cấu hình. Vui lòng thêm biến môi trường NEXT_PUBLIC_FIREBASE_* trong .env.local."
      );
      return;
    }

    const auth = getFirebaseAuth();
    if (!auth) {
      setErrorMsg("Không thể khởi tạo Firebase Auth.");
      return;
    }

    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const idToken = await cred.user.getIdToken();

      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });

      const rawText = await res.text();
      let data: { error?: string } = {};
      try {
        data = JSON.parse(rawText);
      } catch {
        data = { error: `Lỗi server (${res.status}): ${rawText.slice(0, 120)}` };
      }

      if (!res.ok) {
        setErrorMsg(data.error || `Đăng nhập không thành công (${res.status}).`);
        return;
      }

      showToast("Đăng nhập thành công.", "success");
      router.push("/admin");
      router.refresh();
    } catch (err: unknown) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code: string }).code)
          : "";
      let msg = "Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.";
      if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
        msg = "Email hoặc mật khẩu không đúng.";
      } else if (code === "auth/unauthorized-domain") {
        msg = "Domain này chưa được thêm vào Authorized domains trong Firebase Authentication.";
      } else if (code === "auth/too-many-requests") {
        msg = "Thử sai quá nhiều lần. Vui lòng đợi một lát rồi thử lại.";
      } else if (code) {
        msg = `Đăng nhập thất bại (${code}).`;
      }
      setErrorMsg(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative">
      <div className="absolute top-5 right-5">
        <ThemeToggle />
      </div>

      <div
        className="w-full max-w-[420px] rounded-[14px] p-9"
        style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-[18px]">
          <Link
            href="/"
            className="inline-flex items-center min-h-[44px] font-display font-bold text-[22px] no-underline hover:no-underline"
            style={{ color: "inherit" }}
          >
            nhuthang<span style={{ color: "var(--acc)" }}>.</span>
          </Link>

          <h1 className="m-0 font-display font-bold text-[24px] leading-[1.2] tracking-[-0.01em]">
            Đăng nhập quản trị
          </h1>

          {errorMsg && (
            <div className="rounded-[10px] px-3.5 py-2.5 text-sm bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400">
              {errorMsg}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label htmlFor="em" className="text-[14px] font-semibold">
              Email
            </label>
            <input
              id="em"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ban@example.com"
              required
              className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
              style={{
                border: "1px solid var(--line)",
                background: "var(--bg)",
                color: "var(--ink)",
              }}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="pw" className="text-[14px] font-semibold">
              Mật khẩu
            </label>
            <input
              id="pw"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
              style={{
                border: "1px solid var(--line)",
                background: "var(--bg)",
                color: "var(--ink)",
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold cursor-pointer disabled:opacity-60"
            style={{
              background: "var(--acc)",
              color: "var(--on)",
              border: "1px solid var(--acc)",
            }}
          >
            {loading ? "Đang xác thực..." : "Đăng nhập"}
          </button>

          <Link href="/" className="text-center text-[14px]">
            ← Về trang web
          </Link>
        </form>
      </div>
    </div>
  );
}
