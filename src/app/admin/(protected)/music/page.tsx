import { getMusicTracks } from "@/services/firestore";
import { AdminMusicClient } from "@/components/admin/AdminMusicClient";

export default async function AdminMusicPage() {
  const tracks = await getMusicTracks();
  return <AdminMusicClient initialTracks={tracks} />;
}
