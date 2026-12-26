"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
import type { BlogPost } from "@/types/portfolio";
import { formatInputDate, slugifyVi } from "@/lib/utils/format";
import { remarkCleanMarkdownFeatures } from "@/lib/utils/markdown";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { useToast } from "@/components/shared/ToastProvider";
import { MermaidDiagram } from "@/components/shared/MermaidDiagram";
import { uploadAdminMediaFile } from "@/lib/utils/client-upload";

export function PostEditorClient({ initialPost }: { initialPost?: BlogPost }) {
  const router = useRouter();
  const { showToast } = useToast();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [title, setTitle] = useState(initialPost?.title || "");
  const [slug, setSlug] = useState(initialPost?.slug || "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initialPost));
  const [category, setCategory] = useState(initialPost?.category || "Chuyện nghề");
  const [tagsRaw, setTagsRaw] = useState((initialPost?.tags || []).join(", "));
  const [excerpt, setExcerpt] = useState(initialPost?.excerpt || "");
  const [content, setContent] = useState(initialPost?.content || "");
  const [coverImage, setCoverImage] = useState(initialPost?.coverImage || "");
  const [publishedDate, setPublishedDate] = useState(
    formatInputDate(initialPost?.publishedAt || initialPost?.createdAt)
  );
  const [featured, setFeatured] = useState(Boolean(initialPost?.featured));
  const [seoTitle, setSeoTitle] = useState(initialPost?.seo?.title || "");
  const [seoDesc, setSeoDesc] = useState(initialPost?.seo?.description || "");
  const [previewMode, setPreviewMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  // Warn on unsaved changes
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    setDirty(true);
    if (!slugTouched) {
      setSlug(slugifyVi(val));
    }
  };

  const insertMarkdown = (prefix: string, suffix = "", placeholder = "văn bản") => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = content.slice(start, end) || placeholder;
    const next =
      content.slice(0, start) + prefix + selected + suffix + content.slice(end);
    setContent(next);
    setDirty(true);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length + selected.length);
    }, 0);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const item = await uploadAdminMediaFile(file, { folder: "blog" });
      insertMarkdown(`\n![${file.name}](${item.url})\n`, "", "");
      showToast("Đã tải ảnh lên và chèn vào bài viết.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Tải ảnh thất bại.", "error");
    } finally {
      e.target.value = "";
    }
  };

  const handleSave = async (status: "draft" | "published") => {
    if (!title.trim() || !slug.trim() || !content.trim()) {
      showToast("Vui lòng nhập đầy đủ Tiêu đề, Đường dẫn và Nội dung.", "error");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        slug: slug.trim(),
        category: category.trim() || "Chung",
        tags: tagsRaw
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        excerpt: excerpt.trim(),
        content,
        coverImage: coverImage.trim(),
        featured,
        status,
        publishedAt: publishedDate ? new Date(publishedDate).toISOString() : null,
        seo: {
          title: seoTitle.trim(),
          description: seoDesc.trim(),
          ogImage: coverImage.trim(),
        },
      };

      const url = initialPost
        ? `/api/admin/posts/${initialPost.id}`
        : "/api/admin/posts";
      const method = initialPost ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Không thể lưu bài viết.", "error");
        return;
      }

      setDirty(false);
      showToast(
        status === "published" ? "Đã đăng bài viết!" : "Đã lưu bản nháp.",
        "success"
      );
      router.push("/admin/posts");
      router.refresh();
    } catch {
      showToast("Lỗi kết nối khi lưu bài.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-3 justify-between items-center">
        <h1 className="m-0 font-display font-bold text-[28px] leading-[1.2] tracking-[-0.01em]">
          {initialPost ? "Sửa bài viết" : "Soạn bài"}
        </h1>
        <div className="flex gap-2.5 items-center">
          <Link href="/admin/posts">← Danh sách</Link>
          <div className="hidden md:block">
            <ThemeToggle />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-4 items-start">
        {/* Main Editor Card */}
        <div
          className="rounded-[14px] p-6 flex-[3_1_480px]"
          style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
        >
          <div className="flex flex-col gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="pt" className="text-[14px] font-semibold">
                Tiêu đề
              </label>
              <input
                id="pt"
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Nhập tiêu đề bài viết..."
                className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
                style={{
                  border: "1px solid var(--line)",
                  background: "var(--bg)",
                  color: "var(--ink)",
                }}
              />
            </div>

            {/* Markdown Toolbar */}
            <div className="flex flex-wrap gap-2 items-center">
              <button
                type="button"
                onClick={() => insertMarkdown("**", "**", "chữ đậm")}
                className="min-h-[40px] px-4 rounded-[10px] text-[13px] font-semibold cursor-pointer"
                style={{ background: "var(--surf)", color: "var(--ink)", border: "1px solid var(--line)" }}
              >
                Đậm
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown("*", "*", "chữ nghiêng")}
                className="min-h-[40px] px-4 rounded-[10px] text-[13px] font-semibold cursor-pointer"
                style={{ background: "var(--surf)", color: "var(--ink)", border: "1px solid var(--line)" }}
              >
                Nghiêng
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown("\n## ", "", "Tiêu đề mục")}
                className="min-h-[40px] px-4 rounded-[10px] text-[13px] font-semibold cursor-pointer"
                style={{ background: "var(--surf)", color: "var(--ink)", border: "1px solid var(--line)" }}
              >
                Tiêu đề
              </button>
              <button
                type="button"
                onClick={() => insertMarkdown("[", "](https://)", "tên link")}
                className="min-h-[40px] px-4 rounded-[10px] text-[13px] font-semibold cursor-pointer"
                style={{ background: "var(--surf)", color: "var(--ink)", border: "1px solid var(--line)" }}
              >
                Link
              </button>
              <label
                className="inline-flex items-center justify-center min-h-[40px] px-4 rounded-[10px] text-[13px] font-semibold cursor-pointer"
                style={{ background: "var(--surf)", color: "var(--ink)", border: "1px solid var(--line)" }}
              >
                Ảnh
                <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </label>
              <button
                type="button"
                onClick={() => insertMarkdown("\n```cisco\n", "\n```\n", "show ip route")}
                className="min-h-[40px] px-4 rounded-[10px] text-[13px] font-semibold cursor-pointer"
                style={{ background: "var(--surf)", color: "var(--ink)", border: "1px solid var(--line)" }}
              >
                Code
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode((v) => !v)}
                className="ml-auto min-h-[40px] px-4 rounded-[10px] text-[13px] font-semibold cursor-pointer"
                style={{ background: "var(--soft)", color: "var(--ink)" }}
              >
                {previewMode ? "Soạn thảo" : "Xem trước"}
              </button>
            </div>

            {previewMode ? (
              <div
                className="prose-nt min-h-[420px] p-4 rounded-[10px]"
                style={{ border: "1px solid var(--line)", background: "var(--bg)" }}
              >
                <ReactMarkdown
                  remarkPlugins={[remarkGfm, remarkCleanMarkdownFeatures]}
                  rehypePlugins={[rehypeSanitize]}
                  components={{
                    code({ className, children, ...props }) {
                      const match = /language-(\w+)/.exec(className || "");
                      if (match && match[1].toLowerCase() === "mermaid") {
                        return <MermaidDiagram chart={String(children || "")} />;
                      }
                      return (
                        <code className={className} {...props}>
                          {children}
                        </code>
                      );
                    },
                  }}
                >
                  {content || "*Chưa có nội dung*"}
                </ReactMarkdown>
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="pc" className="text-[14px] font-semibold">
                  Nội dung (Markdown)
                </label>
                <textarea
                  ref={textareaRef}
                  id="pc"
                  rows={18}
                  value={content}
                  onChange={(e) => {
                    setContent(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="Bắt đầu viết ở đây…"
                  className="px-3.5 py-3 rounded-[10px] text-[15px] leading-[1.7] w-full font-mono-code"
                  style={{
                    border: "1px solid var(--line)",
                    background: "var(--bg)",
                    color: "var(--ink)",
                  }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Publish Sidebar */}
        <div className="flex flex-col gap-4 flex-[1_1_280px]">
          <div
            className="rounded-[14px] p-6"
            style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
          >
            <div className="flex flex-col gap-3.5">
              <h2 className="m-0 font-display font-bold text-[17px] leading-[1.3]">
                Xuất bản
              </h2>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="sl" className="text-[14px] font-semibold">
                  Đường dẫn
                </label>
                <input
                  id="sl"
                  type="text"
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value);
                    setDirty(true);
                  }}
                  className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full font-mono-code"
                  style={{
                    border: "1px solid var(--line)",
                    background: "var(--bg)",
                    color: "var(--ink)",
                  }}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="pd" className="text-[14px] font-semibold">
                  Ngày đăng
                </label>
                <input
                  id="pd"
                  type="date"
                  value={publishedDate}
                  onChange={(e) => {
                    setPublishedDate(e.target.value);
                    setDirty(true);
                  }}
                  className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
                  style={{
                    border: "1px solid var(--line)",
                    background: "var(--bg)",
                    color: "var(--ink)",
                  }}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="tg" className="text-[14px] font-semibold">
                  Chủ đề
                </label>
                <input
                  id="tg"
                  type="text"
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    setDirty(true);
                  }}
                  className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
                  style={{
                    border: "1px solid var(--line)",
                    background: "var(--bg)",
                    color: "var(--ink)",
                  }}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="post-tags" className="text-[14px] font-semibold">
                  Thẻ (cách nhau dấu phẩy)
                </label>
                <input
                  id="post-tags"
                  type="text"
                  value={tagsRaw}
                  onChange={(e) => {
                    setTagsRaw(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="VLAN, Switching"
                  className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
                  style={{
                    border: "1px solid var(--line)",
                    background: "var(--bg)",
                    color: "var(--ink)",
                  }}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="post-cover" className="text-[14px] font-semibold">
                  URL ảnh bìa
                </label>
                <input
                  id="post-cover"
                  type="text"
                  value={coverImage}
                  onChange={(e) => {
                    setCoverImage(e.target.value);
                    setDirty(true);
                  }}
                  placeholder="https://..."
                  className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
                  style={{
                    border: "1px solid var(--line)",
                    background: "var(--bg)",
                    color: "var(--ink)",
                  }}
                />
              </div>

              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => {
                    setFeatured(e.target.checked);
                    setDirty(true);
                  }}
                  className="w-4 h-4"
                />
                Bài viết nổi bật
              </label>

              <div className="flex flex-wrap gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave("published")}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold cursor-pointer disabled:opacity-60"
                  style={{
                    background: "var(--acc)",
                    color: "var(--on)",
                    border: "1px solid var(--acc)",
                  }}
                >
                  Đăng bài
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave("draft")}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold cursor-pointer disabled:opacity-60"
                  style={{
                    background: "var(--surf)",
                    color: "var(--ink)",
                    border: "1px solid var(--line)",
                  }}
                >
                  Lưu nháp
                </button>
              </div>
            </div>
          </div>

          {/* SEO Card */}
          <div
            className="rounded-[14px] p-6"
            style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
          >
            <div className="flex flex-col gap-3">
              <h2 className="m-0 font-display font-bold text-[17px] leading-[1.3]">SEO</h2>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="seo-title" className="text-[13px] font-semibold">
                  SEO Title
                </label>
                <input
                  id="seo-title"
                  type="text"
                  value={seoTitle}
                  onChange={(e) => {
                    setSeoTitle(e.target.value);
                    setDirty(true);
                  }}
                  className="h-[40px] px-3 rounded-[10px] text-[14px] w-full"
                  style={{
                    border: "1px solid var(--line)",
                    background: "var(--bg)",
                    color: "var(--ink)",
                  }}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="seo-desc" className="text-[13px] font-semibold">
                  SEO Description
                </label>
                <textarea
                  id="seo-desc"
                  rows={2}
                  value={seoDesc}
                  onChange={(e) => {
                    setSeoDesc(e.target.value);
                    setDirty(true);
                  }}
                  className="px-3 py-2 rounded-[10px] text-[14px] w-full"
                  style={{
                    border: "1px solid var(--line)",
                    background: "var(--bg)",
                    color: "var(--ink)",
                  }}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="post-excerpt" className="text-[13px] font-semibold">
                  Tóm tắt ngắn
                </label>
                <textarea
                  id="post-excerpt"
                  rows={2}
                  value={excerpt}
                  onChange={(e) => {
                    setExcerpt(e.target.value);
                    setDirty(true);
                  }}
                  className="px-3 py-2 rounded-[10px] text-[14px] w-full"
                  style={{
                    border: "1px solid var(--line)",
                    background: "var(--bg)",
                    color: "var(--ink)",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
