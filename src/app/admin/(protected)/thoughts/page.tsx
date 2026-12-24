import { getAdminThoughts, getSiteSettings } from "@/services/firestore";
import { AdminThoughtsClient } from "@/components/admin/AdminThoughtsClient";

export default async function AdminThoughtsPage() {
  const [thoughts, settings] = await Promise.all([
    getAdminThoughts(),
    getSiteSettings(),
  ]);

  return (
    <AdminThoughtsClient
      initialThoughts={thoughts}
      defaultPrivate={settings.defaultThoughtPrivate}
    />
  );
}
