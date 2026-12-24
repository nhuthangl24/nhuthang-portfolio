import { getAdminProjects } from "@/services/firestore";
import { AdminProjectsClient } from "@/components/admin/AdminProjectsClient";

export default async function AdminProjectsPage() {
  const projects = await getAdminProjects();
  return <AdminProjectsClient initialProjects={projects} />;
}
