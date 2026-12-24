"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { BlogPost } from "@/types/portfolio";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { useToast } from "@/components/shared/ToastProvider";

export function AdminPostsClient({ initialPosts }: { initialPosts: BlogPost[] }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [posts, setPosts] = useState(initialPosts);
  const [query, setQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<BlogPost | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return posts;
    return posts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    );
  }, [posts, query]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/admin/posts/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const d = await res.json();
        showToast(d.error || "Không thể xoá bài viết.", "error");
        return;
      }
      setPosts((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      showToast("Đã xoá bài viết.", "success");
      setDeleteTarget(null);
      router.refresh();
    } catch {
      showToast("Lỗi kết nối.", "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-3 justify-between items-center">
        <h1 className="m-0 font-display font-bold text-[28px] leading-[1.2] tracking-[-0.01em]">
          Bài viết
        </h1>
        <div className="flex gap-2.5 items-center">
          <Link
            href="/admin/posts/new"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold no-underline hover:no-underline"
            style={{
              background: "var(--acc)",
              color: "var(--on)",
              border: "1px solid var(--acc)",
            }}
          >
            Viết bài
          </Link>
          <div className="hidden md:block">
            <ThemeToggle />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="ps" className="text-[14px] font-semibold">
          Tìm theo tiêu đề
        </label>
        <input
          id="ps"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Gõ để tìm…"
          className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
          style={{
            border: "1px solid var(--line)",
            background: "var(--bg)",
            color: "var(--ink)",
          }}
        />
      </div>

      <div
        className="rounded-[14px] p-2"
        style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse min-w-[620px]">
            <thead>
              <tr>
                <th className="text-left px-4 py-3 font-mono-code font-semibold text-[12px]" style={{ color: "var(--mut)" }}>
                  TIÊU ĐỀ
                </th>
                <th className="text-left px-4 py-3 font-mono-code font-semibold text-[12px]" style={{ color: "var(--mut)" }}>
                  CHỦ ĐỀ
                </th>
                <th className="text-left px-4 py-3 font-mono-code font-semibold text-[12px]" style={{ color: "var(--mut)" }}>
                  TRẠNG THÁI
                </th>
                <th className="text-left px-4 py-3 font-mono-code font-semibold text-[12px]" style={{ color: "var(--mut)" }}>
                  LƯỢT XEM
                </th>
                <th className="text-left px-4 py-3 font-mono-code font-semibold text-[12px]" style={{ color: "var(--mut)" }}>
                  THAO TÁC
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-6 text-sm"
                    style={{ borderTop: "1px solid var(--line)", color: "var(--mut)" }}
                  >
                    Không có bài viết nào.
                  </td>
                </tr>
              ) : (
                filtered.map((post) => (
                  <tr key={post.id}>
                    <td className="px-4 py-3.5 text-[14px]" style={{ borderTop: "1px solid var(--line)" }}>
                      {post.title}
                    </td>
                    <td className="px-4 py-3.5 text-[14px]" style={{ borderTop: "1px solid var(--line)" }}>
                      {post.category}
                    </td>
                    <td className="px-4 py-3.5 text-[14px]" style={{ borderTop: "1px solid var(--line)" }}>
                      {post.status === "published" ? (
                        <span
                          className="font-mono-code text-[12px] px-2.5 py-[5px] rounded-[6px] whitespace-nowrap"
                          style={{ background: "var(--soft)", color: "var(--ok)" }}
                        >
                          ● Đã đăng
                        </span>
                      ) : (
                        <span
                          className="font-mono-code text-[12px] px-2.5 py-[5px] rounded-[6px] whitespace-nowrap"
                          style={{ background: "var(--soft)", color: "var(--warn)" }}
                        >
                          ○ Bản nháp
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-[14px]" style={{ borderTop: "1px solid var(--line)" }}>
                      {post.status === "published" ? post.views : "—"}
                    </td>
                    <td className="px-4 py-3.5 text-[14px]" style={{ borderTop: "1px solid var(--line)" }}>
                      <div className="flex items-center gap-3">
                        <Link href={`/admin/posts/${post.id}`}>Sửa</Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(post)}
                          className="text-red-500 text-sm cursor-pointer bg-transparent border-0 p-0"
                        >
                          Xoá
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Xoá bài viết?"
        message={`Bạn có chắc muốn xoá bài “${deleteTarget?.title}”? Thao tác này không thể hoàn tác.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
