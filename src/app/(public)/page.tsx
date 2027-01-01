import Link from "next/link";
import {
  getCvData,
  getPublishedBlogPosts,
  getPublishedProjects,
  getSiteSettings,
} from "@/services/firestore";
import { formatShortDate } from "@/lib/utils/format";
import { Reveal } from "@/components/shared/Reveal";
import { HeroHeadline } from "@/components/shared/HeroHeadline";
import { HandwritingUnderline } from "@/components/shared/HandwritingGreeting";
import { BoilingDoodle, InkArrowNote } from "@/components/shared/HandwrittenDoodle";
import { TetSpringBranchSeal } from "@/components/shared/TetDecorations";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [cvData, labs, posts, settings] = await Promise.all([
    getCvData(false),
    getPublishedProjects(3),
    getPublishedBlogPosts(4),
    getSiteSettings(),
  ]);
  const tetOnMain = settings.tetMode === "all";

  const { profile, experiences, education, skills, certifications } = cvData;
  const allSkillChips = skills.flatMap((g) => g.items).slice(0, 8);
  const displaySkills =
    allSkillChips.length > 0
      ? allSkillChips
      : ["VLAN", "OSPF", "Firewall", "VPN", "Wireshark", "Zabbix", "Linux"];

  const journeyItems = [
    ...experiences.map((e) => ({
      year: e.period.split("–")[0]?.trim() || e.period,
      title: e.role,
      org: e.company,
    })),
    ...certifications.map((c) => ({
      year: c.year || "—",
      title: c.name,
      org: c.issuer,
    })),
    ...education.map((ed) => ({
      year: ed.period.split("–")[0]?.trim() || ed.period,
      title: ed.major,
      org: ed.school,
    })),
  ].slice(0, 4);

  return (
    <div className="flex flex-col gap-14">
      {/* Hero */}
      <section className="flex flex-wrap gap-14 items-center pt-6 pb-4">
        <div className="flex flex-col gap-[22px] flex-[1_1_520px] min-w-0">
          {(profile.eyebrow || tetOnMain) ? (
            <div className="flex flex-wrap items-center gap-3">
              {profile.eyebrow ? (
                <span
                  className="font-mono-code font-semibold text-[13px]"
                  style={{ color: "var(--acc)" }}
                >
                  {profile.eyebrow}
                </span>
              ) : null}
              {tetOnMain && <TetSpringBranchSeal />}
            </div>
          ) : null}
          <HeroHeadline text={profile.headline} />
          <span style={{ color: "var(--mut)", fontSize: 18, lineHeight: 1.7 }}>
            {profile.intro}
          </span>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/cv"
              className="btn-interactive inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold no-underline hover:no-underline"
              style={{
                background: "var(--acc)",
                color: "var(--on)",
                border: "1px solid var(--acc)",
              }}
            >
              View CV
            </Link>
            <Link
              href="/projects"
              className="btn-interactive inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold no-underline hover:no-underline"
              style={{
                background: "var(--surf)",
                color: "var(--ink)",
                border: "1px solid var(--line)",
              }}
            >
              View Projects
            </Link>
            <Link
              href="/contact"
              className="btn-interactive inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold no-underline hover:no-underline"
              style={{
                background: "var(--surf)",
                color: "var(--ink)",
                border: "1px solid var(--line)",
              }}
            >
              Contact
            </Link>
            <div className="hidden sm:inline-flex items-center gap-1 pl-1">
              <InkArrowNote label="open to network roles" direction="left" />
              <BoilingDoodle kind="sparkle" always />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {displaySkills.map((sk) => (
              <span
                key={sk}
                className="chip-hover font-mono-code text-[12px] px-2.5 py-[5px] rounded-[6px] whitespace-nowrap"
                style={{ background: "var(--soft)", color: "var(--ink)" }}
              >
                {sk}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Specialties */}
      <Reveal>
        <section className="flex flex-col gap-[18px]">
          <div className="flex flex-col gap-1.5">
            <span className="font-mono-code font-semibold text-[13px]" style={{ color: "var(--acc)" }}>
              SPECIALTIES
            </span>
            <h2 className="m-0 font-display font-bold text-[30px] leading-[1.3]">What I do</h2>
            <HandwritingUnderline width={120} />
          </div>
          <div className="flex flex-wrap gap-4">
            {profile.specialties.map((sp) => (
              <div
                key={sp.title}
                className="card-hover flex-[1_1_230px] rounded-[14px] p-6"
                style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
              >
                <div className="flex flex-col gap-1.5">
                  <b className="font-display font-bold text-[18px]">{sp.title}</b>
                  <span style={{ color: "var(--mut)", fontSize: 14, lineHeight: 1.7 }}>
                    {sp.description}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </Reveal>

      {/* Featured Labs */}
      <Reveal delay={80}>
        <section className="flex flex-col gap-[18px]">
        <div className="flex flex-wrap gap-3 justify-between items-end">
          <div className="flex flex-col gap-1.5">
            <span className="font-mono-code font-semibold text-[13px]" style={{ color: "var(--acc)" }}>
              PROJECTS
            </span>
            <h2 className="m-0 font-display font-bold text-[30px] leading-[1.3]">Featured projects</h2>
            <HandwritingUnderline width={160} />
          </div>
          <Link href="/projects">All projects →</Link>
        </div>

        {labs.length === 0 ? (
          <div
            className="rounded-[14px] p-6 text-sm"
            style={{ background: "var(--surf)", border: "1px solid var(--line)", color: "var(--mut)" }}
          >
            No published projects yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-[18px]">
            {labs.map((lab) => (
              <Link
                key={lab.id}
                href={`/projects/${lab.slug}`}
                className="card-hover min-w-0 rounded-[14px] p-5 flex flex-col justify-between gap-3.5 no-underline hover:no-underline"
                style={{
                  background: "var(--surf)",
                  border: "1px solid var(--line)",
                  color: "var(--ink)",
                }}
              >
                <div className="flex flex-col gap-2">
                  {lab.category ? (
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="font-mono-code text-[11.5px] font-semibold px-2 py-0.5 rounded-[5px]"
                        style={{ background: "var(--soft)", color: "var(--acc)" }}
                      >
                        {lab.category}
                      </span>
                      {lab.sourceUrl ? (
                        <span
                          className="font-mono-code text-[11.5px]"
                          style={{ color: "var(--mut)" }}
                        >
                          GitHub ↗
                        </span>
                      ) : null}
                    </div>
                  ) : null}
                  <b className="font-display font-bold text-[19px] leading-[1.35]">
                    {lab.title}
                  </b>
                  <span style={{ color: "var(--mut)", fontSize: 14, lineHeight: 1.7 }}>
                    {lab.summary}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {lab.technologies.slice(0, 4).map((tech) => (
                    <span
                      key={tech}
                      className="font-mono-code text-[12px] px-2.5 py-[5px] rounded-[6px] whitespace-nowrap"
                      style={{ background: "var(--soft)", color: "var(--ink)" }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        )}
        </section>
      </Reveal>

      {/* Journey + Blog */}
      <Reveal delay={80}>
        <section className="flex flex-wrap gap-8 items-start">
        <div className="flex flex-col gap-[18px] flex-[1_1_440px] min-w-0">
          <div className="flex flex-col gap-1.5">
            <span className="font-mono-code font-semibold text-[13px]" style={{ color: "var(--acc)" }}>
              JOURNEY
            </span>
            <h2 className="m-0 font-display font-bold text-[30px] leading-[1.3]">Experience &amp; Credentials</h2>
            <HandwritingUnderline width={190} />
          </div>

          <div
            className="rounded-[14px] px-6 py-2"
            style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
          >
            {journeyItems.length === 0 ? (
              <div className="py-5 text-sm" style={{ color: "var(--mut)" }}>
                No experience or education records yet.
              </div>
            ) : (
              journeyItems.map((item, idx) => (
                <div
                  key={`${item.title}-${idx}`}
                  className="flex gap-[18px] py-4"
                  style={idx > 0 ? { borderTop: "1px solid var(--line)" } : undefined}
                >
                  <span
                    className="w-16 shrink-0 font-mono-code font-semibold text-[13px]"
                    style={{ color: "var(--acc)" }}
                  >
                    {item.year}
                  </span>
                  <div className="flex flex-col gap-0.5 flex-1">
                    <b>{item.title}</b>
                    <span style={{ color: "var(--mut)", fontSize: 14, lineHeight: 1.7 }}>
                      {item.org}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="flex flex-col gap-[18px] flex-[1_1_520px] min-w-0">
          <div className="flex flex-wrap gap-3 justify-between items-end">
            <div className="flex flex-col gap-1.5">
              <span className="font-mono-code font-semibold text-[13px]" style={{ color: "var(--acc)" }}>
                BLOG
              </span>
              <h2 className="m-0 font-display font-bold text-[30px] leading-[1.3]">Latest notes</h2>
              <HandwritingUnderline width={135} />
            </div>
            <Link href="/blog">All posts →</Link>
          </div>

          <div
            className="rounded-[14px] px-6 pt-1 pb-2"
            style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
          >
            {posts.length === 0 ? (
              <div className="py-5 text-sm" style={{ color: "var(--mut)" }}>
                No published blog posts yet.
              </div>
            ) : (
              posts.map((post, idx) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="row-hover flex flex-wrap gap-x-4 gap-y-2.5 items-center py-5 no-underline hover:no-underline"
                  style={{
                    color: "var(--ink)",
                    borderBottom: idx < posts.length - 1 ? "1px solid var(--line)" : undefined,
                  }}
                >
                  <span
                    className="font-mono-code text-[12px] px-2.5 py-[5px] rounded-[6px] whitespace-nowrap"
                    style={{ background: "var(--soft)", color: "var(--ink)" }}
                  >
                    {post.category}
                  </span>
                  <b className="flex-[1_1_300px] text-[18px]">{post.title}</b>
                  <span className="font-mono-code text-[13px]" style={{ color: "var(--mut)" }}>
                    {formatShortDate(post.publishedAt || post.createdAt)}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
        </section>
      </Reveal>

      {/* Bottom CTA */}
      <Reveal delay={80}>
        <section
          className="card-hover rounded-[14px] p-9"
          style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
        >
        <div className="flex flex-wrap gap-5 items-center">
          <div className="flex flex-col gap-2 flex-[1_1_360px]">
            <h2 className="m-0 font-display font-bold text-[28px] leading-[1.3]">
              Looking for a Network Engineer?
            </h2>
            <span style={{ color: "var(--mut)", fontSize: 15, lineHeight: 1.7 }}>
              View my resume online or download a PDF copy.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/cv"
              className="btn-interactive inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold no-underline hover:no-underline"
              style={{
                background: "var(--acc)",
                color: "var(--on)",
                border: "1px solid var(--acc)",
              }}
            >
              View &amp; Download CV
            </Link>
            <Link
              href="/contact"
              className="btn-interactive inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold no-underline hover:no-underline"
              style={{
                background: "var(--surf)",
                color: "var(--ink)",
                border: "1px solid var(--line)",
              }}
            >
              Send a message
            </Link>
            <div className="hidden sm:inline-flex items-center gap-1 pl-1">
              <InkArrowNote label="grab a copy" direction="left" />
              <BoilingDoodle kind="sparkle" always />
            </div>
          </div>
        </div>
        </section>
      </Reveal>
    </div>
  );
}
