import { getCvData } from "@/services/firestore";
import { AdminCvClient } from "@/components/admin/AdminCvClient";

export default async function AdminCvPage() {
  const data = await getCvData(true);
  return <AdminCvClient initialData={data} />;
}
