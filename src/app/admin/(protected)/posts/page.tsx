import { getAdminBlogPosts } from "@/services/firestore";
import { AdminPostsClient } from "@/components/admin/AdminPostsClient";

export default async function AdminPostsPage() {
  const posts = await getAdminBlogPosts();
  return <AdminPostsClient initialPosts={posts} />;
}
