import type { Metadata } from "next";
import { getPublishedBlogPosts } from "@/services/firestore";
import { BlogListClient } from "@/components/public/BlogListClient";
import { HandwritingUnderline } from "@/components/shared/HandwritingGreeting";
import { BoilingDoodle } from "@/components/shared/HandwrittenDoodle";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog",
  description: "Network engineering notes, troubleshooting logs, and security architecture.",
};

export default async function BlogPage() {
  const posts = await getPublishedBlogPosts();

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <span
          className="font-mono-code font-semibold text-[13px]"
          style={{ color: "var(--acc)" }}
        >
          BLOG
        </span>
        <div className="flex items-center gap-3">
          <h1 className="m-0 font-display font-bold text-[36px] sm:text-[44px] leading-[1.2] tracking-[-0.01em]">
            Notes from a Network Engineer
          </h1>
          <BoilingDoodle kind="coffee" always />
        </div>
        <HandwritingUnderline width={180} />
      </div>

      <BlogListClient posts={posts} />
    </>
  );
}
