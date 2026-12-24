import { notFound } from "next/navigation";
import { getBlogPostById } from "@/services/firestore";
import { PostEditorClient } from "@/components/admin/PostEditorClient";

export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const post = await getBlogPostById(id);
  if (!post) notFound();

  return <PostEditorClient initialPost={post} />;
}
