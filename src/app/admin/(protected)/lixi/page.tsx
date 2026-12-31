import { getAdminLixiCampaigns } from "@/lib/lixi-server";
import { AdminLixiClient } from "@/components/admin/AdminLixiClient";

export const dynamic = "force-dynamic";

export default async function AdminLixiPage() {
  const campaigns = await getAdminLixiCampaigns();
  return <AdminLixiClient initialCampaigns={campaigns} />;
}
