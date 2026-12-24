import type { Metadata } from "next";
import Link from "next/link";
import { getCvData, getPublishedProjects, getSiteSettings } from "@/services/firestore";
import { CvDownloadButton } from "@/components/public/CvDownloadButton";
import { HandwritingUnderline } from "@/components/shared/HandwritingGreeting";
import { BoilingDoodle } from "@/components/shared/HandwrittenDoodle";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "CV / Resume",
  description: "Curriculum Vitae, skills, certifications, work experience, and education.",
};

export default async function CvPage() {
  const [{ profile, experiences, education, skills, certifications }, projects, settings] =
    await Promise.all([getCvData(false), getPublishedProjects(), getSiteSettings()]);

  return (
    <>
      <div className="flex flex-wrap gap-4 justify-between items-center">
        <div className="flex flex-col gap-1.5">
          <span
            className="font-mono-code font-semibold text-[13px]"
            style={{ color: "var(--acc)" }}
          >
            RESUME
          </span>
          <div className="flex items-center gap-3">
            <h1 className="m-0 font-display font-bold text-[36px] sm:text-[44px] leading-[1.2] tracking-[-0.01em]">
              Curriculum Vitae
            </h1>
            <BoilingDoodle kind="sparkle" always />
          </div>
          <HandwritingUnderline width={170} />
        </div>
        <CvDownloadButton
          cvFileUrl={profile.cvFileUrl}
          allowDownload={settings.allowCvDownload}
        />
      </div>

      <div className="flex flex-wrap gap-5 items-start">
        {/* Left column */}
        <div className="flex flex-col gap-4 flex-[1_1_280px] min-w-0">
          {/* Profile Card */}
          <div
            className="rounded-[14px] p-6"
            style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
          >
            <div className="flex flex-col gap-2.5">
              <div
                className="w-full aspect-square rounded-[12px] overflow-hidden flex items-center justify-center"
                style={{ background: "var(--soft)", color: "var(--mut)" }}
              >
                {profile.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={profile.avatarUrl}
                    alt={profile.displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span>Photo</span>
                )}
              </div>
              <b className="font-display font-bold text-[22px]">{profile.displayName}</b>
              <span style={{ color: "var(--mut)", fontSize: 14, lineHeight: 1.7 }}>
                {profile.roleTitle}
              </span>
              {(profile.email || profile.phone || profile.city) && (
                <span style={{ color: "var(--mut)", fontSize: 14, lineHeight: 1.7 }}>
                  {[profile.email, profile.phone].filter(Boolean).join(" · ")}
                  {profile.city ? (
                    <>
                      <br />
                      {profile.city}
                    </>
                  ) : null}
                </span>
              )}
            </div>
          </div>

          {/* Skills Card */}
          <div
            className="rounded-[14px] p-6"
            style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
          >
            <div className="flex flex-col gap-4">
              <h2 className="m-0 font-display font-bold text-[18px] leading-[1.3]">Skills</h2>
              {skills.length === 0 ? (
                <span className="text-sm" style={{ color: "var(--mut)" }}>
                  No skills added yet.
                </span>
              ) : (
                skills.map((group) => (
                  <div key={group.id} className="flex flex-col gap-2">
                    <b className="text-[13px]">{group.category}</b>
                    <div className="flex flex-wrap gap-2">
                      {group.items.map((item) => (
                        <span
                          key={item}
                          className="font-mono-code text-[12px] px-2.5 py-[5px] rounded-[6px] whitespace-nowrap"
                          style={{ background: "var(--soft)", color: "var(--ink)" }}
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Certifications Card */}
          <div
            className="rounded-[14px] p-6"
            style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
          >
            <div className="flex flex-col gap-3">
              <h2 className="m-0 font-display font-bold text-[18px] leading-[1.3]">Certifications</h2>
              {certifications.length === 0 ? (
                <span style={{ color: "var(--mut)", fontSize: 14, lineHeight: 1.7 }}>
                  No certifications added yet.
                </span>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {certifications.map((cert) => (
                    <div
                      key={cert.id}
                      className="flex flex-col gap-1 rounded-[10px] px-3.5 py-2.5"
                      style={{ background: "var(--soft)" }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <b className="font-mono-code text-[13px]" style={{ color: "var(--ink)" }}>
                          {cert.name}
                        </b>
                        {cert.year ? (
                          <span className="font-mono-code text-[11px]" style={{ color: "var(--acc)" }}>
                            {cert.year}
                          </span>
                        ) : null}
                      </div>
                      {cert.issuer ? (
                        <span className="text-[12.5px] leading-[1.5]" style={{ color: "var(--mut)" }}>
                          {cert.issuer}
                        </span>
                      ) : null}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-4 flex-[3_1_560px] min-w-0">
          {/* Objective */}
          <div
            className="rounded-[14px] p-6"
            style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
          >
            <div className="flex flex-col gap-2.5">
              <h2 className="m-0 font-display font-bold text-[20px] leading-[1.3]">Objective</h2>
              <span style={{ color: "var(--mut)", fontSize: 15, lineHeight: 1.7 }}>
                {profile.objective}
              </span>
            </div>
          </div>

          {/* Experience */}
          <div
            className="rounded-[14px] p-6"
            style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
          >
            <div className="flex flex-col gap-3.5">
              <h2 className="m-0 font-display font-bold text-[20px] leading-[1.3]">Experience</h2>
              {experiences.length === 0 ? (
                <span className="text-sm" style={{ color: "var(--mut)" }}>
                  No experience added yet.
                </span>
              ) : (
                experiences.map((exp) => (
                  <div
                    key={exp.id}
                    className="flex flex-col gap-2.5 py-5"
                    style={{ borderTop: "1px solid var(--line)" }}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-4">
                      <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                        <b className="text-[17px]">{exp.role}</b>
                        <span style={{ color: "var(--mut)", fontSize: 14 }}>
                          {exp.company}
                        </span>
                      </div>
                      <span
                        className="self-start shrink-0 font-mono-code text-[12px] px-2.5 py-1 rounded-[6px] whitespace-nowrap"
                        style={{ background: "var(--soft)", color: "var(--acc)" }}
                      >
                        {exp.period}
                      </span>
                    </div>
                    {exp.bullets.length > 0 && (
                      <ul
                        className="m-0 pl-5 list-disc space-y-1.5 text-[14px] leading-[1.75]"
                        style={{ color: "var(--mut)" }}
                      >
                        {exp.bullets.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Projects */}
          <div
            className="rounded-[14px] p-6"
            style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
          >
            <div className="flex flex-col gap-3.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="m-0 font-display font-bold text-[20px] leading-[1.3]">Projects</h2>
                <Link href="/projects" className="text-sm">
                  View all →
                </Link>
              </div>
              {projects.length === 0 ? (
                <span className="text-sm" style={{ color: "var(--mut)" }}>
                  No projects published yet.
                </span>
              ) : (
                projects.map((proj) => (
                  <div
                    key={proj.id}
                    className="flex flex-col gap-2 py-4"
                    style={{ borderTop: "1px solid var(--line)" }}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <Link
                        href={`/projects/${proj.slug}`}
                        className="text-[17px] font-bold"
                        style={{ color: "var(--ink)" }}
                      >
                        {proj.title}
                      </Link>
                      {proj.sourceUrl && (
                        <a
                          href={proj.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-mono-code"
                        >
                          GitHub ↗
                        </a>
                      )}
                    </div>
                    <span style={{ color: "var(--mut)", fontSize: 14, lineHeight: 1.65 }}>
                      {proj.summary}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {proj.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="font-mono-code text-[11px] px-2 py-0.5 rounded-[5px]"
                          style={{ background: "var(--soft)", color: "var(--ink)" }}
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Education */}
          {education.length > 0 && (
            <div
              className="rounded-[14px] p-6"
              style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
            >
              <div className="flex flex-col gap-3.5">
                <h2 className="m-0 font-display font-bold text-[20px] leading-[1.3]">Education</h2>
                {education.map((edu) => (
                  <div
                    key={edu.id}
                    className="flex flex-col gap-2 py-5"
                    style={{ borderTop: "1px solid var(--line)" }}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-4">
                      <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                        <b className="text-[17px]">{edu.major}</b>
                        <span style={{ color: "var(--mut)", fontSize: 14 }}>
                          {edu.school}
                        </span>
                      </div>
                      <span
                        className="self-start shrink-0 font-mono-code text-[12px] px-2.5 py-1 rounded-[6px] whitespace-nowrap"
                        style={{ background: "var(--soft)", color: "var(--acc)" }}
                      >
                        {edu.period}
                      </span>
                    </div>
                    {edu.bullets.length > 0 && (
                      <ul
                        className="m-0 pl-5 list-disc space-y-1.5 text-[14px] leading-[1.75]"
                        style={{ color: "var(--mut)" }}
                      >
                        {edu.bullets.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
