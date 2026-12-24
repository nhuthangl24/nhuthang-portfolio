import { getSiteSettings } from "@/services/firestore";
import { AdminSettingsClient } from "@/components/admin/AdminSettingsClient";

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();
  return <AdminSettingsClient initialSettings={settings} />;
}
