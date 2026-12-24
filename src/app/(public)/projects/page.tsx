import type { Metadata } from "next";
import { getPublishedProjects } from "@/services/firestore";
import { ProjectsFilterClient } from "@/components/public/ProjectsFilterClient";
import { HandwritingUnderline } from "@/components/shared/HandwritingGreeting";
import { BoilingDoodle } from "@/components/shared/HandwrittenDoodle";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Projects",
  description: "Network & security engineering projects: routing, switching, NGFW, VPN, SIEM, and automation.",
};

export default async function ProjectsPage() {
  const projects = await getPublishedProjects();

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <span
          className="font-mono-code font-semibold text-[13px]"
          style={{ color: "var(--acc)" }}
        >
          PROJECTS
        </span>
        <div className="flex items-center gap-3">
          <h1 className="m-0 font-display font-bold text-[36px] sm:text-[44px] leading-[1.2] tracking-[-0.01em]">
            Selected projects
          </h1>
          <BoilingDoodle kind="sparkle" always />
        </div>
        <HandwritingUnderline width={165} />
      </div>

      <ProjectsFilterClient projects={projects} />
    </>
  );
}
