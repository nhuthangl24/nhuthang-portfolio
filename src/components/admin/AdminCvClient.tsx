"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  ProfileData,
  SkillGroup,
} from "@/types/portfolio";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { useToast } from "@/components/shared/ToastProvider";

export function AdminCvClient({
  initialData,
}: {
  initialData: {
    profile: ProfileData;
    experiences: ExperienceItem[];
    education: EducationItem[];
    skills: SkillGroup[];
    certifications: CertificationItem[];
  };
}) {
  const router = useRouter();
  const { showToast } = useToast();

  const [profile, setProfile] = useState(initialData.profile);
  const [experiences, setExperiences] = useState(initialData.experiences);
  const [education, setEducation] = useState(initialData.education);

  const [skillsText, setSkillsText] = useState(
    initialData.skills.map((s) => `${s.category}: ${s.items.join(", ")}`).join("\n") ||
      "Mạng: VLAN, STP, OSPF, NAT\nBảo mật: Firewall, IPsec, ACL\nCông cụ: Wireshark, Zabbix, Linux"
  );
  const [certsText, setCertsText] = useState(
    initialData.certifications.map((c) => `${c.name} · ${c.issuer} · ${c.year}`).join("\n")
  );

  // New Experience form
  const [showExpForm, setShowExpForm] = useState(false);
  const [newExpRole, setNewExpRole] = useState("");
  const [newExpCompany, setNewExpCompany] = useState("");
  const [newExpPeriod, setNewExpPeriod] = useState("");
  const [newExpBullets, setNewExpBullets] = useState("");

  // New Education form
  const [showEduForm, setShowEduForm] = useState(false);
  const [newEduMajor, setNewEduMajor] = useState("");
  const [newEduSchool, setNewEduSchool] = useState("");
  const [newEduPeriod, setNewEduPeriod] = useState("");
  const [newEduBullets, setNewEduBullets] = useState("");

  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleFileUpload = async (
    file: File,
    folder: "documents" | "profile"
  ) => {
    setUploadingPdf(true);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("folder", folder);

    try {
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Tải file thất bại.", "error");
        return;
      }
      const nextProfile =
        folder === "documents"
          ? { ...profile, cvFileUrl: data.item.url, cvFileName: file.name }
          : { ...profile, avatarUrl: data.item.url };
      setProfile(nextProfile);

      await fetch("/api/admin/cv", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "profile", data: nextProfile }),
      });

      showToast(
        folder === "documents" ? "Đã tải lên file CV PDF." : "Đã cập nhật ảnh đại diện.",
        "success"
      );
      router.refresh();
    } catch {
      showToast("Lỗi kết nối.", "error");
    } finally {
      setUploadingPdf(false);
    }
  };

  const handleSaveProfileAndSkills = async () => {
    setSaving(true);
    try {
      await fetch("/api/admin/cv", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ section: "profile", data: profile }),
      });

      const parsedSkills = skillsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const [catPart, itemsPart] = line.includes(":")
            ? line.split(":", 2)
            : ["Kỹ năng", line];
          return {
            category: catPart.trim(),
            items: itemsPart
              .split(",")
              .map((i) => i.trim())
              .filter(Boolean),
          };
        });

      const parsedCerts = certsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean)
        .map((line) => {
          const parts = line.split("·").map((p) => p.trim());
          return {
            name: parts[0] || "",
            issuer: parts[1] || "",
            year: parts[2] || "",
          };
        });

      const res = await fetch("/api/admin/cv", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          section: "skills_certs",
          skills: parsedSkills,
          certifications: parsedCerts,
        }),
      });

      if (!res.ok) {
        showToast("Không thể lưu thông tin.", "error");
        return;
      }

      showToast("Đã lưu thay đổi CV.", "success");
      router.refresh();
    } catch {
      showToast("Lỗi kết nối.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleAddExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExpRole.trim() || !newExpCompany.trim() || !newExpPeriod.trim()) return;
    const bullets = newExpBullets
      .split("\n")
      .map((b) => b.trim())
      .filter(Boolean);

    const res = await fetch("/api/admin/cv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "experience",
        data: {
          role: newExpRole.trim(),
          company: newExpCompany.trim(),
          period: newExpPeriod.trim(),
          bullets,
          visible: true,
          order: experiences.length + 1,
        },
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setExperiences((prev) => [
        ...prev,
        {
          id: data.id,
          role: newExpRole.trim(),
          company: newExpCompany.trim(),
          period: newExpPeriod.trim(),
          bullets,
          visible: true,
          order: experiences.length + 1,
        },
      ]);
      setNewExpRole("");
      setNewExpCompany("");
      setNewExpPeriod("");
      setNewExpBullets("");
      setShowExpForm(false);
      showToast("Đã thêm kinh nghiệm.", "success");
      router.refresh();
    }
  };

  const handleAddEducation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEduMajor.trim() || !newEduSchool.trim() || !newEduPeriod.trim()) return;
    const bullets = newEduBullets
      .split("\n")
      .map((b) => b.trim())
      .filter(Boolean);

    const res = await fetch("/api/admin/cv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "education",
        data: {
          major: newEduMajor.trim(),
          school: newEduSchool.trim(),
          period: newEduPeriod.trim(),
          bullets,
          visible: true,
          order: education.length + 1,
        },
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setEducation((prev) => [
        ...prev,
        {
          id: data.id,
          major: newEduMajor.trim(),
          school: newEduSchool.trim(),
          period: newEduPeriod.trim(),
          bullets,
          visible: true,
          order: education.length + 1,
        },
      ]);
      setNewEduMajor("");
      setNewEduSchool("");
      setNewEduPeriod("");
      setNewEduBullets("");
      setShowEduForm(false);
      showToast("Đã thêm học vấn.", "success");
      router.refresh();
    }
  };

  const toggleItemVisibility = async (
    type: "experience" | "education",
    id: string,
    visible: boolean
  ) => {
    const res = await fetch("/api/admin/cv", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, id, visible: !visible }),
    });
    if (res.ok) {
      if (type === "experience") {
        setExperiences((prev) =>
          prev.map((x) => (x.id === id ? { ...x, visible: !visible } : x))
        );
      } else {
        setEducation((prev) =>
          prev.map((x) => (x.id === id ? { ...x, visible: !visible } : x))
        );
      }
      router.refresh();
    }
  };

  const deleteItem = async (type: "experience" | "education", id: string) => {
    const res = await fetch(`/api/admin/cv?type=${type}&id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      if (type === "experience") {
        setExperiences((prev) => prev.filter((x) => x.id !== id));
      } else {
        setEducation((prev) => prev.filter((x) => x.id !== id));
      }
      showToast("Đã xoá mục.", "success");
      router.refresh();
    }
  };

  return (
    <>
      <div className="flex flex-wrap gap-3 justify-between items-center">
        <h1 className="m-0 font-display font-bold text-[28px] leading-[1.2] tracking-[-0.01em]">
          CV / Resume
        </h1>
        <div className="flex gap-2.5 items-center">
          <Link
            href="/cv"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold no-underline hover:no-underline"
            style={{
              background: "var(--surf)",
              color: "var(--ink)",
              border: "1px solid var(--line)",
            }}
          >
            Xem CV
          </Link>
          <div className="hidden md:block">
            <ThemeToggle />
          </div>
        </div>
      </div>

      {/* CV File Upload */}
      <div
        className="rounded-[14px] p-6"
        style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
      >
        <div className="flex flex-col gap-3">
          <h2 className="m-0 font-display font-bold text-[17px] leading-[1.3]">
            File CV để tải về
          </h2>
          <label
            className="block rounded-[12px] p-7 text-center cursor-pointer"
            style={{ border: "2px dashed var(--line)", color: "var(--mut)" }}
          >
            {uploadingPdf ? "Đang tải lên..." : "Chọn hoặc kéo file PDF vào đây"}
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileUpload(f, "documents");
              }}
            />
          </label>
          <span style={{ color: "var(--mut)", fontSize: 14 }}>
            Đang dùng: {profile.cvFileName || "Chưa có file CV"}
          </span>
        </div>
      </div>

      {/* Profile Info */}
      <div
        className="rounded-[14px] p-6"
        style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
      >
        <div className="flex flex-col gap-3.5">
          <h2 className="m-0 font-display font-bold text-[17px] leading-[1.3]">
            Thông tin cá nhân &amp; giới thiệu
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <input
              type="text"
              value={profile.displayName}
              onChange={(e) => setProfile({ ...profile, displayName: e.target.value })}
              placeholder="Tên hiển thị"
              className="h-[44px] px-3.5 rounded-[10px] text-[15px]"
              style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
            />
            <input
              type="text"
              value={profile.roleTitle}
              onChange={(e) => setProfile({ ...profile, roleTitle: e.target.value })}
              placeholder="Chức danh"
              className="h-[44px] px-3.5 rounded-[10px] text-[15px]"
              style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
            />
            <input
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              placeholder="Email"
              className="h-[44px] px-3.5 rounded-[10px] text-[15px]"
              style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
            />
            <input
              type="text"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              placeholder="Số điện thoại"
              className="h-[44px] px-3.5 rounded-[10px] text-[15px]"
              style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
            />
            <input
              type="text"
              value={profile.city}
              onChange={(e) => setProfile({ ...profile, city: e.target.value })}
              placeholder="Thành phố"
              className="h-[44px] px-3.5 rounded-[10px] text-[15px]"
              style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
            />
            <label
              className="inline-flex items-center justify-center h-[44px] px-3.5 rounded-[10px] text-sm cursor-pointer"
              style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
            >
              {profile.avatarUrl ? "Đổi ảnh đại diện" : "Tải ảnh đại diện"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFileUpload(f, "profile");
                }}
              />
            </label>
          </div>
          <input
            type="text"
            value={profile.headline}
            onChange={(e) => setProfile({ ...profile, headline: e.target.value })}
            placeholder="Câu slogan trang chủ"
            className="h-[44px] px-3.5 rounded-[10px] text-[15px]"
            style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
          />
          <textarea
            rows={2}
            value={profile.objective}
            onChange={(e) => setProfile({ ...profile, objective: e.target.value })}
            placeholder="Mục tiêu nghề nghiệp"
            className="px-3.5 py-2.5 rounded-[10px] text-[15px]"
            style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
          />
        </div>
      </div>

      {/* Experiences */}
      <div
        className="rounded-[14px] p-6"
        style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
      >
        <div className="flex flex-col gap-3">
          <h2 className="m-0 font-display font-bold text-[17px] leading-[1.3]">Kinh nghiệm</h2>
          {experiences.map((exp) => (
            <div
              key={exp.id}
              className="flex flex-wrap gap-3 justify-between items-center py-3.5"
              style={{ borderTop: "1px solid var(--line)", opacity: exp.visible ? 1 : 0.5 }}
            >
              <div className="flex flex-col gap-0.5">
                <b>{exp.role}</b>
                <span style={{ color: "var(--mut)", fontSize: 13 }}>
                  {exp.company} · {exp.period}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => toggleItemVisibility("experience", exp.id, exp.visible)}
                  className="min-h-[40px] px-4 rounded-[10px] text-sm font-semibold cursor-pointer"
                  style={{ background: "var(--surf)", color: "var(--ink)", border: "1px solid var(--line)" }}
                >
                  {exp.visible ? "Ẩn" : "Hiện"}
                </button>
                <button
                  type="button"
                  onClick={() => deleteItem("experience", exp.id)}
                  className="min-h-[40px] px-4 rounded-[10px] text-sm font-semibold cursor-pointer text-red-500"
                  style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
                >
                  Xoá
                </button>
              </div>
            </div>
          ))}

          {showExpForm ? (
            <form onSubmit={handleAddExperience} className="flex flex-col gap-2.5 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  placeholder="Vị trí (VD: Network Engineer)"
                  value={newExpRole}
                  onChange={(e) => setNewExpRole(e.target.value)}
                  required
                  className="h-[40px] px-3 rounded-[10px] text-sm"
                  style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
                />
                <input
                  type="text"
                  placeholder="Công ty"
                  value={newExpCompany}
                  onChange={(e) => setNewExpCompany(e.target.value)}
                  required
                  className="h-[40px] px-3 rounded-[10px] text-sm"
                  style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
                />
                <input
                  type="text"
                  placeholder="Thời gian (VD: 2024 – nay)"
                  value={newExpPeriod}
                  onChange={(e) => setNewExpPeriod(e.target.value)}
                  required
                  className="h-[40px] px-3 rounded-[10px] text-sm"
                  style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
                />
              </div>
              <textarea
                rows={2}
                placeholder="Mô tả công việc (mỗi dòng 1 ý)"
                value={newExpBullets}
                onChange={(e) => setNewExpBullets(e.target.value)}
                className="px-3 py-2 rounded-[10px] text-sm"
                style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="min-h-[40px] px-4 rounded-[10px] text-sm font-semibold cursor-pointer"
                  style={{ background: "var(--acc)", color: "var(--on)" }}
                >
                  Lưu mục
                </button>
                <button
                  type="button"
                  onClick={() => setShowExpForm(false)}
                  className="min-h-[40px] px-4 rounded-[10px] text-sm cursor-pointer"
                  style={{ border: "1px solid var(--line)", background: "var(--surf)", color: "var(--mut)" }}
                >
                  Huỷ
                </button>
              </div>
            </form>
          ) : (
            <div>
              <button
                type="button"
                onClick={() => setShowExpForm(true)}
                className="min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold cursor-pointer"
                style={{ background: "var(--surf)", color: "var(--ink)", border: "1px solid var(--line)" }}
              >
                Thêm mục
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Education */}
      <div
        className="rounded-[14px] p-6"
        style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
      >
        <div className="flex flex-col gap-3">
          <h2 className="m-0 font-display font-bold text-[17px] leading-[1.3]">Học vấn</h2>
          {education.map((edu) => (
            <div
              key={edu.id}
              className="flex flex-wrap gap-3 justify-between items-center py-3.5"
              style={{ borderTop: "1px solid var(--line)", opacity: edu.visible ? 1 : 0.5 }}
            >
              <div className="flex flex-col gap-0.5">
                <b>{edu.major}</b>
                <span style={{ color: "var(--mut)", fontSize: 13 }}>
                  {edu.school} · {edu.period}
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => toggleItemVisibility("education", edu.id, edu.visible)}
                  className="min-h-[40px] px-4 rounded-[10px] text-sm font-semibold cursor-pointer"
                  style={{ background: "var(--surf)", color: "var(--ink)", border: "1px solid var(--line)" }}
                >
                  {edu.visible ? "Ẩn" : "Hiện"}
                </button>
                <button
                  type="button"
                  onClick={() => deleteItem("education", edu.id)}
                  className="min-h-[40px] px-4 rounded-[10px] text-sm font-semibold cursor-pointer text-red-500"
                  style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
                >
                  Xoá
                </button>
              </div>
            </div>
          ))}

          {showEduForm ? (
            <form onSubmit={handleAddEducation} className="flex flex-col gap-2.5 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  placeholder="Ngành học"
                  value={newEduMajor}
                  onChange={(e) => setNewEduMajor(e.target.value)}
                  required
                  className="h-[40px] px-3 rounded-[10px] text-sm"
                  style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
                />
                <input
                  type="text"
                  placeholder="Trường"
                  value={newEduSchool}
                  onChange={(e) => setNewEduSchool(e.target.value)}
                  required
                  className="h-[40px] px-3 rounded-[10px] text-sm"
                  style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
                />
                <input
                  type="text"
                  placeholder="Niên khoá"
                  value={newEduPeriod}
                  onChange={(e) => setNewEduPeriod(e.target.value)}
                  required
                  className="h-[40px] px-3 rounded-[10px] text-sm"
                  style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
                />
              </div>
              <textarea
                rows={2}
                placeholder="Ghi chú / Đồ án (mỗi dòng 1 ý)"
                value={newEduBullets}
                onChange={(e) => setNewEduBullets(e.target.value)}
                className="px-3 py-2 rounded-[10px] text-sm"
                style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="min-h-[40px] px-4 rounded-[10px] text-sm font-semibold cursor-pointer"
                  style={{ background: "var(--acc)", color: "var(--on)" }}
                >
                  Lưu học vấn
                </button>
                <button
                  type="button"
                  onClick={() => setShowEduForm(false)}
                  className="min-h-[40px] px-4 rounded-[10px] text-sm cursor-pointer"
                  style={{ border: "1px solid var(--line)", background: "var(--surf)", color: "var(--mut)" }}
                >
                  Huỷ
                </button>
              </div>
            </form>
          ) : (
            <div>
              <button
                type="button"
                onClick={() => setShowEduForm(true)}
                className="min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold cursor-pointer"
                style={{ background: "var(--surf)", color: "var(--ink)", border: "1px solid var(--line)" }}
              >
                Thêm học vấn
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Skills & Certifications */}
      <div
        className="rounded-[14px] p-6"
        style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
      >
        <div className="flex flex-col gap-3.5">
          <h2 className="m-0 font-display font-bold text-[17px] leading-[1.3]">
            Kỹ năng và chứng chỉ
          </h2>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="sk" className="text-[14px] font-semibold">
              Kỹ năng (mỗi dòng 1 nhóm: Tên nhóm: kỹ năng 1, kỹ năng 2)
            </label>
            <textarea
              id="sk"
              rows={3}
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              className="px-3.5 py-2.5 rounded-[10px] text-[15px] w-full"
              style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="cc" className="text-[14px] font-semibold">
              Chứng chỉ (mỗi dòng 1 chứng chỉ: Tên · Nơi cấp · Năm)
            </label>
            <textarea
              id="cc"
              rows={3}
              value={certsText}
              onChange={(e) => setCertsText(e.target.value)}
              placeholder="CCNA · Cisco · 2024"
              className="px-3.5 py-2.5 rounded-[10px] text-[15px] w-full"
              style={{ border: "1px solid var(--line)", background: "var(--bg)", color: "var(--ink)" }}
            />
          </div>
          <div>
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveProfileAndSkills}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold cursor-pointer disabled:opacity-60"
              style={{
                background: "var(--acc)",
                color: "var(--on)",
                border: "1px solid var(--acc)",
              }}
            >
              {saving ? "Đang lưu..." : "Lưu thay đổi"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
