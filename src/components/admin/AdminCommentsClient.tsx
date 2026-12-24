"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { BlogComment, CommentStatus } from "@/types/portfolio";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { useToast } from "@/components/shared/ToastProvider";

export function AdminCommentsClient({ initialComments }: { initialComments: BlogComment[] }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [comments, setComments] = useState(initialComments);
  const [filter, setFilter] = useState<"all" | CommentStatus>("pending");
  const [deleteTarget, setDeleteTarget] = useState<BlogComment | null>(null);

  const visible = comments.filter((c) => filter === "all" || c.status === filter);

  const updateStatus = async (id: string, status: CommentStatus) => {
    try {
      const res = await fetch("/api/admin/comments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      if (!res.ok) {
        showToast("Không thể cập nhật trạng thái.", "error");
        return;
      }
      setComments((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
      showToast(status === "approved" ? "Đã duyệt bình luận." : "Đã ẩn bình luận.", "success");
      router.refresh();
    } catch {
      showToast("Lỗi kết nối.", "error");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/admin/comments?id=${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        showToast("Không thể xoá bình luận.", "error");
        return;
      }
      setComments((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      setDeleteTarget(null);
      showToast("Đã xoá bình luận.", "success");
      router.refresh();
    } catch {
      showToast("Lỗi kết nối.", "error");
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-3 justify-between items-center">
        <h1 className="m-0 font-display font-bold text-[28px] leading-[1.2] tracking-[-0.01em]">
          Bình luận chờ duyệt
        </h1>
        <div className="flex gap-2 items-center">
          {(["pending", "approved", "hidden", "all"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className="px-3 py-1.5 rounded-[8px] text-xs font-semibold cursor-pointer"
              style={
                filter === tab
                  ? { background: "var(--acc)", color: "var(--on)" }
                  : { background: "var(--soft)", color: "var(--ink)" }
              }
            >
              {tab === "pending"
                ? "Chờ duyệt"
                : tab === "approved"
                ? "Đã duyệt"
                : tab === "hidden"
                ? "Đã ẩn"
                : "Tất cả"}
            </button>
          ))}
          <div className="hidden md:block">
            <ThemeToggle />
          </div>
        </div>
      </div>

      {visible.length === 0 ? (
        <div
          className="rounded-[14px] p-6 text-sm"
          style={{ background: "var(--surf)", border: "1px solid var(--line)", color: "var(--mut)" }}
        >
          Không có bình luận nào trong mục này.
        </div>
      ) : (
        visible.map((c) => (
          <div
            key={c.id}
            className="rounded-[14px] p-6"
            style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
          >
            <div className="flex flex-wrap gap-4 items-center">
              <div className="flex flex-col gap-1.5 flex-[1_1_360px]">
                <b>{c.authorName}</b>
                <span>{c.content}</span>
                <span style={{ color: "var(--mut)", fontSize: 13 }}>
                  trong “{c.postTitle}”
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {c.status !== "approved" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(c.id, "approved")}
                    className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold cursor-pointer"
                    style={{
                      background: "var(--acc)",
                      color: "var(--on)",
                      border: "1px solid var(--acc)",
                    }}
                  >
                    Duyệt
                  </button>
                )}
                {c.status !== "hidden" && (
                  <button
                    type="button"
                    onClick={() => updateStatus(c.id, "hidden")}
                    className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold cursor-pointer"
                    style={{
                      background: "var(--surf)",
                      color: "var(--ink)",
                      border: "1px solid var(--line)",
                    }}
                  >
                    Ẩn
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setDeleteTarget(c)}
                  className="inline-flex items-center justify-center min-h-[44px] px-4 rounded-[10px] text-[14px] font-semibold cursor-pointer text-red-500"
                  style={{
                    background: "var(--surf)",
                    border: "1px solid var(--line)",
                  }}
                >
                  Xoá
                </button>
              </div>
            </div>
          </div>
        ))
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Xoá bình luận?"
        message={`Xoá bình luận của ${deleteTarget?.authorName}?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
