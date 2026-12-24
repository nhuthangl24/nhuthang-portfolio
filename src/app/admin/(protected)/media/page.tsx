import { getAdminMedia } from "@/services/firestore";
import { AdminMediaClient } from "@/components/admin/AdminMediaClient";

export default async function AdminMediaPage() {
  const media = await getAdminMedia();
  return <AdminMediaClient initialMedia={media} />;
}
