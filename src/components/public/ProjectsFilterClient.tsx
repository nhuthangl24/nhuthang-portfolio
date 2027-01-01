"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import type { ProjectLab } from "@/types/portfolio";

export function ProjectsFilterClient({ projects }: { projects: ProjectLab[] }) {
  const [selectedCat, setSelectedCat] = useState("All");

  const categories = useMemo(() => {
    const cats = Array.from(new Set(projects.map((p) => p.category).filter(Boolean)));
    return ["All", ...cats];
  }, [projects]);

  const filtered = useMemo(() => {
    if (selectedCat === "All") return projects;
    return projects.filter((p) => p.category === selectedCat);
  }, [projects, selectedCat]);

  return (
    <>
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => {
          const active = cat === selectedCat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              aria-pressed={active}
              className="font-mono-code text-[12px] px-3 py-1.5 rounded-[6px] whitespace-nowrap cursor-pointer transition-colors"
              style={
                active
                  ? { background: "var(--acc)", color: "var(--on)" }
                  : { background: "var(--soft)", color: "var(--ink)" }
              }
            >
              {cat}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div
          className="rounded-[14px] p-6 text-sm"
          style={{ background: "var(--surf)", border: "1px solid var(--line)", color: "var(--mut)" }}
        >
          No projects found in this category.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((lab) => (
            <article
              key={lab.id}
              className="card-hover rounded-[14px] p-6 flex flex-col justify-between gap-4"
              style={{
                background: "var(--surf)",
                border: "1px solid var(--line)",
                color: "var(--ink)",
              }}
            >
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-3">
                  {lab.category ? (
                    <span
                      className="font-mono-code text-[11.5px] font-semibold px-2.5 py-1 rounded-[6px]"
                      style={{ background: "var(--soft)", color: "var(--acc)" }}
                    >
                      {lab.category}
                    </span>
                  ) : (
                    <span />
                  )}

                  <div className="flex items-center gap-3 text-[13px] font-semibold">
                    {lab.demoUrl && (
                      <a
                        href={lab.demoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="no-underline hover:underline"
                        style={{ color: "var(--mut)" }}
                      >
                        Demo ↗
                      </a>
                    )}
                    {lab.sourceUrl && (
                      <a
                        href={lab.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 no-underline hover:underline"
                        style={{ color: "var(--acc)" }}
                      >
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.02 11.02 0 0 1 5.78 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                        </svg>
                        GitHub ↗
                      </a>
                    )}
                  </div>
                </div>

                <Link
                  href={`/projects/${lab.slug}`}
                  className="no-underline hover:no-underline group"
                  style={{ color: "var(--ink)" }}
                >
                  <h2 className="m-0 font-display font-bold text-[20px] leading-[1.35] group-hover:underline">
                    {lab.title}
                  </h2>
                </Link>

                <p
                  className="m-0 text-[14.5px] leading-[1.7]"
                  style={{ color: "var(--mut)" }}
                >
                  {lab.summary}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {lab.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="font-mono-code text-[12px] px-2.5 py-[5px] rounded-[6px] whitespace-nowrap"
                    style={{ background: "var(--soft)", color: "var(--ink)" }}
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
