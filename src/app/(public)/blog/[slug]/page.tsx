import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
import {
  getApprovedCommentsByPostId,
  getPublishedBlogPostBySlug,
} from "@/services/firestore";
import { formatFullDate } from "@/lib/utils/format";
import {
  extractTextFromReactNode,
  githubHeadingSlug,
  remarkCleanMarkdownFeatures,
} from "@/lib/utils/markdown";
import { BlogCommentSection } from "@/components/public/BlogCommentSection";
import { CodeBlock } from "@/components/shared/CodeBlock";
import { MermaidDiagram } from "@/components/shared/MermaidDiagram";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPublishedBlogPostBySlug(slug);
  if (!post) return { title: "Post not found" };
  return {
    title: post.seo?.title || post.title,
    description: post.seo?.description || post.excerpt,
    openGraph: {
      title: post.seo?.title || post.title,
      description: post.seo?.description || post.excerpt,
      type: "article",
      publishedTime: post.publishedAt || post.createdAt,
      images: post.coverImage ? [post.coverImage] : undefined,
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPublishedBlogPostBySlug(slug);
  if (!post) notFound();

  const comments = await getApprovedCommentsByPostId(post.id);

  return (
    <article className="flex flex-col gap-[18px] max-w-[820px] w-full mx-auto">
      <div>
        <Link href="/blog">← Blog</Link>
      </div>

      <h1 className="m-0 font-display font-bold text-[32px] sm:text-[38px] leading-[1.2] tracking-[-0.01em]">
        {post.title}
      </h1>

      <div className="flex flex-wrap gap-3 items-center">
        <span
          className="font-mono-code text-[12px] px-2.5 py-[5px] rounded-[6px] whitespace-nowrap"
          style={{ background: "var(--soft)", color: "var(--ink)" }}
        >
          {post.category}
        </span>
        <span style={{ color: "var(--mut)", fontSize: 13, lineHeight: 1.7 }}>
          {formatFullDate(post.publishedAt || post.createdAt)} · {post.readingMinutes} min read
        </span>
      </div>

      {post.coverImage && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={post.coverImage}
          alt={post.title}
          className="w-full max-h-[420px] object-cover rounded-[14px] border"
          style={{ borderColor: "var(--line)" }}
        />
      )}

      <div className="prose-nt">
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkCleanMarkdownFeatures]}
          rehypePlugins={[rehypeSanitize]}
          components={{
            h2({ children, ...props }) {
              const id = githubHeadingSlug(extractTextFromReactNode(children));
              return (
                <h2 id={id} {...props}>
                  {children}
                </h2>
              );
            },
            h3({ children, ...props }) {
              const id = githubHeadingSlug(extractTextFromReactNode(children));
              return (
                <h3 id={id} {...props}>
                  {children}
                </h3>
              );
            },
            h4({ children, ...props }) {
              const id = githubHeadingSlug(extractTextFromReactNode(children));
              return (
                <h4 id={id} {...props}>
                  {children}
                </h4>
              );
            },
            pre({ children }) {
              return <>{children}</>;
            },
            code({ className, children, ...props }) {
              const match = /language-(\w+)/.exec(className || "");
              const lang = match ? match[1].toLowerCase() : "";
              const text = String(children || "");
              if (lang === "mermaid") {
                return <MermaidDiagram chart={text} />;
              }
              const isBlock = Boolean(match) || text.includes("\n");
              if (isBlock) {
                return <CodeBlock code={text} header={lang || "cli"} />;
              }
              return (
                <code className={className} {...props}>
                  {children}
                </code>
              );
            },
          }}
        >
          {post.content}
        </ReactMarkdown>
      </div>

      {post.tags && post.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-2">
          {post.tags.map((tag) => (
            <span
              key={tag}
              className="font-mono-code text-[12px] px-2.5 py-[5px] rounded-[6px]"
              style={{ background: "var(--soft)", color: "var(--mut)" }}
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      <BlogCommentSection
        postId={post.id}
        postTitle={post.title}
        postSlug={post.slug}
        initialComments={comments}
      />
    </article>
  );
}
