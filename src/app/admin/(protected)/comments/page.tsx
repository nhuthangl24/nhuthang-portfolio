import { getAdminComments } from "@/services/firestore";
import { AdminCommentsClient } from "@/components/admin/AdminCommentsClient";

export default async function AdminCommentsPage() {
  const comments = await getAdminComments();
  return <AdminCommentsClient initialComments={comments} />;
}
