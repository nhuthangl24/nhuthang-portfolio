"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import type { ProjectLab } from "@/types/portfolio";
import { LabTopologySvg } from "./LabTopologySvg";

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
        <div className="flex flex-wrap gap-5">
          {filtered.map((lab) => (
            <Link
              key={lab.id}
              href={`/projects/${lab.slug}`}
              className="card-hover flex-[1_1_480px] min-w-0 rounded-[14px] overflow-hidden no-underline hover:no-underline"
              style={{
                background: "var(--surf)",
                border: "1px solid var(--line)",
                color: "var(--ink)",
              }}
            >
              <div
                className="h-[150px] flex items-center justify-center overflow-hidden"
                style={{ background: "var(--soft)" }}
              >
                {lab.thumbnailUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={lab.thumbnailUrl}
                    alt={lab.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <LabTopologySvg variant={lab.topologyVariant} />
                )}
              </div>
              <div className="flex flex-col gap-2.5 p-5">
                <b className="font-display font-bold text-[20px]">{lab.title}</b>
                <span style={{ color: "var(--mut)", fontSize: 14, lineHeight: 1.7 }}>
                  {lab.summary}
                </span>
                <div className="flex flex-wrap gap-2">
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
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
