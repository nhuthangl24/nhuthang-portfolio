"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import type { ThoughtMood, ThoughtNote } from "@/types/portfolio";
import { formatShortDate } from "@/lib/utils/format";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { useToast } from "@/components/shared/ToastProvider";

const MOODS: Array<{ id: ThoughtMood; label: string }> = [
  { id: "vui", label: "Vui" },
  { id: "yen", label: "Bình yên" },
  { id: "buon", label: "Hơi buồn" },
];

export function AdminThoughtsClient({
  initialThoughts,
  defaultPrivate,
}: {
  initialThoughts: ThoughtNote[];
  defaultPrivate: boolean;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [thoughts, setThoughts] = useState(initialThoughts);
  const [filterMood, setFilterMood] = useState<"all" | ThoughtMood>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [content, setContent] = useState("");
  const [mood, setMood] = useState<ThoughtMood>("yen");
  const [isPublic, setIsPublic] = useState(!defaultPrivate);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ThoughtNote | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setContent("");
    setMood("yen");
    setIsPublic(!defaultPrivate);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) {
      showToast("Vui lòng nhập nội dung note.", "error");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        content: content.trim(),
        mood,
        colorVariant: mood === "vui" ? "peach" : mood === "buon" ? "blue" : "yellow",
        status: isPublic ? "published" : "draft",
      };

      const url = editingId ? `/api/admin/thoughts/${editingId}` : "/api/admin/thoughts";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Không thể lưu note.", "error");
        return;
      }

      if (editingId) {
        setThoughts((prev) => prev.map((t) => (t.id === editingId ? data.thought : t)));
        showToast("Đã cập nhật note.", "success");
      } else {
        setThoughts((prev) => [data.thought, ...prev]);
        showToast("Đã lưu note mới.", "success");
      }
      resetForm();
      router.refresh();
    } catch {
      showToast("Lỗi kết nối.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/admin/thoughts/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        showToast("Không thể xoá note.", "error");
        return;
      }
      setThoughts((prev) => prev.filter((t) => t.id !== deleteTarget.id));
      if (editingId === deleteTarget.id) resetForm();
      setDeleteTarget(null);
      showToast("Đã xoá note.", "success");
      router.refresh();
    } catch {
      showToast("Lỗi kết nối.", "error");
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-3 justify-between items-center">
        <h1 className="m-0 font-display font-bold text-[28px] leading-[1.2] tracking-[-0.01em]">
          Tâm sự
        </h1>
        <div className="hidden md:block">
          <ThemeToggle />
        </div>
      </div>

      <div className="flex flex-wrap gap-4 items-start">
        <div
          className="rounded-[14px] p-6 flex-[1_1_360px]"
          style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
        >
          <form onSubmit={handleSave} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="nn" className="text-[14px] font-semibold">
                {editingId ? "Chỉnh sửa note" : "Note mới"}
              </label>
              <textarea
                id="nn"
                rows={6}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Hôm nay của bạn thế nào?"
                className="px-3.5 py-3 rounded-[10px] text-[15px] leading-[1.7] w-full"
                style={{
                  border: "1px solid var(--line)",
                  background: "var(--bg)",
                  color: "var(--ink)",
                }}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {MOODS.map((m) => {
                const active = mood === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMood(m.id)}
                    className="font-mono-code text-[12px] px-3 py-1.5 rounded-[6px] whitespace-nowrap cursor-pointer"
                    style={
                      active
                        ? { background: "var(--acc)", color: "var(--on)" }
                        : { background: "var(--soft)", color: "var(--ink)" }
                    }
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setIsPublic((v) => !v)}
                aria-pressed={isPublic}
                className="min-h-[44px] px-[18px] rounded-[10px] text-[14px] cursor-pointer"
                style={{
                  border: "1px solid var(--line)",
                  background: "var(--bg)",
                  color: "var(--ink)",
                }}
              >
                {isPublic ? "Công khai trên web" : "Chỉ mình tôi"}
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold cursor-pointer disabled:opacity-60"
                style={{
                  background: "var(--acc)",
                  color: "var(--on)",
                  border: "1px solid var(--acc)",
                }}
              >
                {saving ? "Đang lưu..." : editingId ? "Cập nhật" : "Lưu note"}
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="min-h-[44px] px-4 rounded-[10px] text-[14px] cursor-pointer"
                  style={{
                    background: "var(--surf)",
                    color: "var(--mut)",
                    border: "1px solid var(--line)",
                  }}
                >
                  Huỷ
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="flex flex-col gap-3 flex-[1_1_360px]">
          <div className="flex flex-wrap gap-2">
            {([{ id: "all", label: "Tất cả" }, ...MOODS] as const).map((tab) => {
              const active = filterMood === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterMood(tab.id)}
                  className="min-h-[38px] px-3.5 rounded-[10px] text-[13px] cursor-pointer"
                  style={{
                    border: "1px solid var(--line)",
                    background: active ? "var(--acc)" : "var(--surf)",
                    color: active ? "var(--on)" : "var(--ink)",
                    fontWeight: active ? 600 : 400,
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          {thoughts.filter((n) => filterMood === "all" || n.mood === filterMood).length === 0 ? (
            <div
              className="rounded-[14px] p-5 text-sm"
              style={{ background: "var(--surf)", border: "1px solid var(--line)", color: "var(--mut)" }}
            >
              Chưa có note nào.
            </div>
          ) : (
            thoughts
              .filter((n) => filterMood === "all" || n.mood === filterMood)
              .map((n) => (
              <div
                key={n.id}
                className="rounded-[14px] p-[18px]"
                style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
              >
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap gap-2.5 items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span style={{ color: "var(--mut)", fontSize: 13 }}>
                        {formatShortDate(n.createdAt)}
                      </span>
                      {n.status === "published" ? (
                        <span
                          className="font-mono-code text-[12px] px-2.5 py-[4px] rounded-[6px]"
                          style={{ background: "var(--soft)", color: "var(--ok)" }}
                        >
                          ● Đã đăng
                        </span>
                      ) : (
                        <span
                          className="font-mono-code text-[12px] px-2.5 py-[4px] rounded-[6px]"
                          style={{ background: "var(--soft)", color: "var(--ink)" }}
                        >
                          Chỉ mình tôi
                        </span>
                      )}
                    </div>
                    <div className="flex gap-3 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(n.id);
                          setContent(n.content);
                          setMood(n.mood);
                          setIsPublic(n.status === "published");
                        }}
                        className="cursor-pointer bg-transparent border-0 p-0"
                        style={{ color: "var(--acc)" }}
                      >
                        Sửa
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(n)}
                        className="cursor-pointer bg-transparent border-0 p-0 text-red-500"
                      >
                        Xoá
                      </button>
                    </div>
                  </div>
                  <span className="font-display font-semibold text-[17px] leading-[1.5]">
                    {n.content}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Xoá note tâm sự?"
        message="Bạn có chắc muốn xoá dòng tâm sự này?"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
