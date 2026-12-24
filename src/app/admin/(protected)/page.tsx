import Link from "next/link";
import {
  getAdminBlogPosts,
  getAdminComments,
  getAdminProjects,
  getAdminThoughts,
  getAnalyticsSummary,
} from "@/services/firestore";
import { formatShortDate } from "@/lib/utils/format";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { DashboardQuickNote } from "@/components/admin/DashboardQuickNote";
import { SeedButton } from "@/components/admin/SeedButton";

export default async function AdminDashboardPage() {
  const [posts, projects, thoughts, comments, analytics] = await Promise.all([
    getAdminBlogPosts(),
    getAdminProjects(),
    getAdminThoughts(),
    getAdminComments(),
    getAnalyticsSummary(),
  ]);

  const pendingComments = comments.filter((c) => c.status === "pending").length;
  const recentPosts = posts.slice(0, 5);
  const maxView = Math.max(1, ...analytics.dailyViews.map((d) => d.count));

  return (
    <>
      <div className="flex flex-wrap gap-3 justify-between items-center">
        <h1 className="m-0 font-display font-bold text-[28px] leading-[1.2] tracking-[-0.01em]">
          Chào Thắng
        </h1>
        <div className="flex gap-2.5 items-center">
          {posts.length === 0 && projects.length === 0 && <SeedButton />}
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

      {/* Stat Cards */}
      <div className="flex flex-wrap gap-4">
        <div
          className="rounded-[14px] p-5 flex-[1_1_180px]"
          style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
        >
          <div className="flex flex-col gap-1">
            <span style={{ color: "var(--mut)", fontSize: 13 }}>Lượt xem 7 ngày</span>
            <b className="font-display font-bold text-[34px]">
              {analytics.views7Days.toLocaleString("vi-VN")}
            </b>
          </div>
        </div>

        <div
          className="rounded-[14px] p-5 flex-[1_1_180px]"
          style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
        >
          <div className="flex flex-col gap-1">
            <span style={{ color: "var(--mut)", fontSize: 13 }}>Lượt tải CV</span>
            <b className="font-display font-bold text-[34px]">
              {analytics.cvDownloads.toLocaleString("vi-VN")}
            </b>
          </div>
        </div>

        <div
          className="rounded-[14px] p-5 flex-[1_1_180px]"
          style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
        >
          <div className="flex flex-col gap-1">
            <span style={{ color: "var(--mut)", fontSize: 13 }}>Bài viết / Lab / Tâm sự</span>
            <b className="font-display font-bold text-[34px]">
              {posts.length} / {projects.length} / {thoughts.length}
            </b>
          </div>
        </div>

        <div
          className="rounded-[14px] p-5 flex-[1_1_180px]"
          style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
        >
          <div className="flex flex-col gap-1">
            <span style={{ color: "var(--mut)", fontSize: 13 }}>Bình luận chờ</span>
            <b className="font-display font-bold text-[34px]">{pendingComments}</b>
          </div>
        </div>
      </div>

      {/* Chart + Quick Note */}
      <div className="flex flex-wrap gap-4">
        <div
          className="rounded-[14px] p-6 flex-[2_1_440px]"
          style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
        >
          <div className="flex flex-col gap-[18px]">
            <h2 className="m-0 font-display font-bold text-[17px] leading-[1.3]">
              Lượt xem theo ngày
            </h2>
            <div className="flex gap-3.5">
              {analytics.dailyViews.map((day) => {
                const barH = Math.max(12, Math.round((day.count / maxView) * 165));
                return (
                  <div
                    key={day.label}
                    className="flex-1 flex flex-col justify-end items-center gap-2 h-[200px]"
                  >
                    <div
                      className="w-full rounded-t-[6px]"
                      style={{ height: barH, background: "var(--acc)" }}
                      title={`${day.label}: ${day.count}`}
                    />
                    <span className="font-mono-code text-[12px]" style={{ color: "var(--mut)" }}>
                      {day.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <DashboardQuickNote />
      </div>

      {/* Recent Posts Table */}
      <div
        className="rounded-[14px] p-2"
        style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse min-w-[620px]">
            <thead>
              <tr>
                <th
                  className="text-left px-4 py-3 font-mono-code font-semibold text-[12px]"
                  style={{ color: "var(--mut)" }}
                >
                  BÀI GẦN ĐÂY
                </th>
                <th
                  className="text-left px-4 py-3 font-mono-code font-semibold text-[12px]"
                  style={{ color: "var(--mut)" }}
                >
                  TRẠNG THÁI
                </th>
                <th
                  className="text-left px-4 py-3 font-mono-code font-semibold text-[12px]"
                  style={{ color: "var(--mut)" }}
                >
                  NGÀY
                </th>
              </tr>
            </thead>
            <tbody>
              {recentPosts.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="px-4 py-6 text-sm"
                    style={{ borderTop: "1px solid var(--line)", color: "var(--mut)" }}
                  >
                    Chưa có bài viết nào.
                  </td>
                </tr>
              ) : (
                recentPosts.map((p) => (
                  <tr key={p.id}>
                    <td
                      className="px-4 py-3.5 text-[14px]"
                      style={{ borderTop: "1px solid var(--line)" }}
                    >
                      <Link href={`/admin/posts/${p.id}`} style={{ color: "var(--ink)" }}>
                        {p.title}
                      </Link>
                    </td>
                    <td
                      className="px-4 py-3.5 text-[14px]"
                      style={{ borderTop: "1px solid var(--line)" }}
                    >
                      {p.status === "published" ? (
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
                    <td
                      className="px-4 py-3.5 text-[14px]"
                      style={{ borderTop: "1px solid var(--line)" }}
                    >
                      {formatShortDate(p.publishedAt || p.updatedAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
