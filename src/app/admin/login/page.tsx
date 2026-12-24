import type { Metadata } from "next";
import { LoginFormClient } from "@/components/admin/LoginFormClient";

export const metadata: Metadata = {
  title: "Đăng nhập quản trị",
};

export default function AdminLoginPage() {
  return <LoginFormClient />;
}
