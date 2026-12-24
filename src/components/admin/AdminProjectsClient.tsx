"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ProjectLab } from "@/types/portfolio";
import { slugifyVi } from "@/lib/utils/format";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { useToast } from "@/components/shared/ToastProvider";

export function AdminProjectsClient({ initialProjects }: { initialProjects: ProjectLab[] }) {
  const router = useRouter();
  const { showToast } = useToast();
  const [projects, setProjects] = useState(initialProjects);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("Routing");
  const [techRaw, setTechRaw] = useState("");
  const [summary, setSummary] = useState("");
  const [requirement, setRequirement] = useState("");
  const [approach, setApproach] = useState("");
  const [lesson, setLesson] = useState("");
  const [configHeader, setConfigHeader] = useState("switch · cấu hình mẫu");
  const [configSnippet, setConfigSnippet] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [demoUrl, setDemoUrl] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [featured, setFeatured] = useState(true);
  const [status, setStatus] = useState<"published" | "draft">("published");
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<ProjectLab | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setSlug("");
    setCategory("Routing");
    setTechRaw("");
    setSummary("");
    setRequirement("");
    setApproach("");
    setLesson("");
    setConfigHeader("switch · cấu hình mẫu");
    setConfigSnippet("");
    setThumbnailUrl("");
    setDemoUrl("");
    setSourceUrl("");
    setFeatured(true);
    setStatus("published");
  };

  const startEdit = (lab: ProjectLab) => {
    setEditingId(lab.id);
    setTitle(lab.title);
    setSlug(lab.slug);
    setCategory(lab.category);
    setTechRaw(lab.technologies.join(", "));
    setSummary(lab.summary);
    setRequirement(lab.requirement);
    setApproach(lab.approach);
    setLesson(lab.lesson);
    setConfigHeader(lab.configHeader || "switch · cấu hình mẫu");
    setConfigSnippet(lab.configSnippet || "");
    setThumbnailUrl(lab.thumbnailUrl || "");
    setDemoUrl(lab.demoUrl || "");
    setSourceUrl(lab.sourceUrl || "");
    setFeatured(lab.featured);
    setStatus(lab.status);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const technologies = techRaw
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (!title.trim() || !summary.trim() || technologies.length === 0) {
      showToast("Vui lòng nhập Tên lab, Công nghệ và Mô tả.", "error");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: title.trim(),
        slug: (slug.trim() || slugifyVi(title)) || `lab-${Date.now()}`,
        category: category.trim() || "Routing",
        summary: summary.trim(),
        description: summary.trim(),
        requirement: requirement.trim() || summary.trim(),
        approach: approach.trim(),
        lesson: lesson.trim(),
        configHeader: configHeader.trim(),
        configSnippet,
        thumbnailUrl: thumbnailUrl.trim(),
        technologies,
        demoUrl: demoUrl.trim(),
        sourceUrl: sourceUrl.trim(),
        featured,
        status,
      };

      const url = editingId ? `/api/admin/projects/${editingId}` : "/api/admin/projects";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Không thể lưu lab.", "error");
        return;
      }

      if (editingId) {
        setProjects((prev) => prev.map((p) => (p.id === editingId ? data.project : p)));
        showToast("Đã cập nhật lab.", "success");
      } else {
        setProjects((prev) => [data.project, ...prev]);
        showToast("Đã thêm lab mới.", "success");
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
      const res = await fetch(`/api/admin/projects/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        showToast("Không thể xoá lab.", "error");
        return;
      }
      setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      if (editingId === deleteTarget.id) resetForm();
      setDeleteTarget(null);
      showToast("Đã xoá lab.", "success");
      router.refresh();
    } catch {
      showToast("Lỗi kết nối.", "error");
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-3 justify-between items-center">
        <h1 className="m-0 font-display font-bold text-[28px] leading-[1.2] tracking-[-0.01em]">
          Lab &amp; dự án
        </h1>
        <div className="hidden md:block">
          <ThemeToggle />
        </div>
      </div>

      {/* Table */}
      <div
        className="rounded-[14px] p-2"
        style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse min-w-[620px]">
            <thead>
              <tr>
                <th className="text-left px-4 py-3 font-mono-code font-semibold text-[12px]" style={{ color: "var(--mut)" }}>
                  TÊN LAB
                </th>
                <th className="text-left px-4 py-3 font-mono-code font-semibold text-[12px]" style={{ color: "var(--mut)" }}>
                  CÔNG NGHỆ
                </th>
                <th className="text-left px-4 py-3 font-mono-code font-semibold text-[12px]" style={{ color: "var(--mut)" }}>
                  HIỂN THỊ
                </th>
                <th className="text-left px-4 py-3 font-mono-code font-semibold text-[12px]" style={{ color: "var(--mut)" }}>
                  THAO TÁC
                </th>
              </tr>
            </thead>
            <tbody>
              {projects.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-6 text-sm"
                    style={{ borderTop: "1px solid var(--line)", color: "var(--mut)" }}
                  >
                    Chưa có bài lab nào.
                  </td>
                </tr>
              ) : (
                projects.map((lab) => (
                  <tr key={lab.id}>
                    <td className="px-4 py-3.5 text-[14px]" style={{ borderTop: "1px solid var(--line)" }}>
                      <b>{lab.title}</b>
                    </td>
                    <td className="px-4 py-3.5 text-[14px]" style={{ borderTop: "1px solid var(--line)" }}>
                      {lab.technologies.join(", ")}
                    </td>
                    <td className="px-4 py-3.5 text-[14px]" style={{ borderTop: "1px solid var(--line)" }}>
                      {lab.status === "published" ? (
                        <span
                          className="font-mono-code text-[12px] px-2.5 py-[5px] rounded-[6px]"
                          style={{ background: "var(--soft)", color: "var(--ok)" }}
                        >
                          ● Đã đăng
                        </span>
                      ) : (
                        <span
                          className="font-mono-code text-[12px] px-2.5 py-[5px] rounded-[6px]"
                          style={{ background: "var(--soft)", color: "var(--warn)" }}
                        >
                          ○ Bản nháp
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-[14px]" style={{ borderTop: "1px solid var(--line)" }}>
                      <div className="flex gap-3 items-center">
                        {lab.status === "published" && (
                          <Link href={`/projects/${lab.slug}`}>Xem</Link>
                        )}
                        <button
                          type="button"
                          onClick={() => startEdit(lab)}
                          className="cursor-pointer bg-transparent border-0 p-0 text-sm"
                          style={{ color: "var(--acc)" }}
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(lab)}
                          className="cursor-pointer bg-transparent border-0 p-0 text-sm text-red-500"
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

      {/* Add / Edit Lab Form */}
      <div
        className="rounded-[14px] p-6"
        style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
      >
        <form onSubmit={handleSave} className="flex flex-col gap-3.5">
          <h2 className="m-0 font-display font-bold text-[17px] leading-[1.3]">
            {editingId ? "Cập nhật lab" : "Thêm lab"}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="pn" className="text-[14px] font-semibold">
                Tên lab
              </label>
              <input
                id="pn"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!editingId) setSlug(slugifyVi(e.target.value));
                }}
                className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
                style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="pslug" className="text-[14px] font-semibold">
                Đường dẫn (slug)
              </label>
              <input
                id="pslug"
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full font-mono-code"
                style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="pk" className="text-[14px] font-semibold">
                Công nghệ (cách nhau dấu phẩy)
              </label>
              <input
                id="pk"
                type="text"
                value={techRaw}
                onChange={(e) => setTechRaw(e.target.value)}
                placeholder="VLAN, OSPF, HSRP"
                className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
                style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="pcat" className="text-[14px] font-semibold">
                Danh mục
              </label>
              <input
                id="pcat"
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Routing / Switching / Bảo mật / Giám sát"
                className="h-[44px] px-3.5 rounded-[10px] text-[15px] w-full"
                style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="pm" className="text-[14px] font-semibold">
              Mô tả
            </label>
            <textarea
              id="pm"
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Lab này giải quyết yêu cầu gì?"
              className="px-3.5 py-3 rounded-[10px] text-[15px] leading-[1.7] w-full"
              style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="preq" className="text-[13px] font-semibold">Yêu cầu</label>
              <input
                id="preq"
                type="text"
                value={requirement}
                onChange={(e) => setRequirement(e.target.value)}
                className="h-[40px] px-3 rounded-[10px] text-[14px]"
                style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="papp" className="text-[13px] font-semibold">Cách làm</label>
              <input
                id="papp"
                type="text"
                value={approach}
                onChange={(e) => setApproach(e.target.value)}
                className="h-[40px] px-3 rounded-[10px] text-[14px]"
                style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="ples" className="text-[13px] font-semibold">Bài học</label>
              <input
                id="ples"
                type="text"
                value={lesson}
                onChange={(e) => setLesson(e.target.value)}
                className="h-[40px] px-3 rounded-[10px] text-[14px]"
                style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="cf" className="text-[14px] font-semibold">
              Cấu hình mẫu
            </label>
            <textarea
              id="cf"
              rows={4}
              value={configSnippet}
              onChange={(e) => setConfigSnippet(e.target.value)}
              placeholder="Dán lệnh cấu hình…"
              className="px-3.5 py-3 rounded-[10px] text-[14px] font-mono-code leading-[1.7] w-full"
              style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <input
              type="text"
              value={thumbnailUrl}
              onChange={(e) => setThumbnailUrl(e.target.value)}
              placeholder="URL ảnh sơ đồ (tuỳ chọn)"
              className="h-[40px] px-3 rounded-[10px] text-[14px]"
              style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
            />
            <input
              type="text"
              value={demoUrl}
              onChange={(e) => setDemoUrl(e.target.value)}
              placeholder="Demo URL (tuỳ chọn)"
              className="h-[40px] px-3 rounded-[10px] text-[14px]"
              style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
            />
            <input
              type="text"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="Source / GitHub URL (tuỳ chọn)"
              className="h-[40px] px-3 rounded-[10px] text-[14px]"
              style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
            />
          </div>

          <div className="flex flex-wrap gap-4 items-center">
            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
              />
              Nổi bật trên trang chủ
            </label>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as "published" | "draft")}
              className="h-[40px] px-3 rounded-[10px] text-sm"
              style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
            >
              <option value="published">Công khai</option>
              <option value="draft">Bản nháp</option>
            </select>
          </div>

          <div className="flex gap-3">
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
              {saving ? "Đang lưu..." : editingId ? "Cập nhật lab" : "Lưu lab"}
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
                Huỷ sửa
              </button>
            )}
          </div>
        </form>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Xoá lab?"
        message={`Bạn có chắc muốn xoá lab “${deleteTarget?.title}”?`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
