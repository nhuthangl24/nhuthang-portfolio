import type { Metadata } from "next";
import Link from "next/link";
import { getProfile } from "@/services/firestore";
import { ContactFormClient } from "@/components/public/ContactFormClient";
import { HandwritingUnderline } from "@/components/shared/HandwritingGreeting";
import { BoilingDoodle, InkArrowNote } from "@/components/shared/HandwrittenDoodle";

export const metadata: Metadata = {
  title: "Contact",
  description: "Questions about networking, security labs, or collaboration — feel free to reach out.",
};

export default async function ContactPage() {
  const profile = await getProfile();

  return (
    <div className="flex flex-wrap gap-10 items-start">
      <div className="flex flex-col gap-[18px] flex-[1_1_380px]">
        <span
          className="font-mono-code font-semibold text-[13px]"
          style={{ color: "var(--acc)" }}
        >
          CONTACT
        </span>
        <div className="flex items-center gap-3">
          <h1 className="m-0 font-display font-bold text-[36px] sm:text-[44px] leading-[1.2] tracking-[-0.01em]">
            Let&apos;s get in touch
          </h1>
          <BoilingDoodle kind="sparkle" always />
        </div>
        <HandwritingUnderline width={160} />
        <InkArrowNote label="say hi anytime" direction="down" />
        <span style={{ color: "var(--mut)", fontSize: 17, lineHeight: 1.7 }}>
          Questions about network engineering, building labs together, or just want to say hello? Drop me a message.
        </span>

        <div
          className="rounded-[14px] p-6"
          style={{ background: "var(--surf)", border: "1px solid var(--line)" }}
        >
          <div className="flex flex-col gap-2" style={{ color: "var(--mut)", fontSize: 15, lineHeight: 1.7 }}>
            <span>Email: {profile.email || "Not set"}</span>
            <span>GitHub: {profile.github || "Not set"}</span>
            <span>LinkedIn: {profile.linkedin || "Not set"}</span>
          </div>
        </div>

        <div>
          <Link
            href="/cv"
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold no-underline hover:no-underline"
            style={{
              background: "var(--surf)",
              color: "var(--ink)",
              border: "1px solid var(--line)",
            }}
          >
            View CV
          </Link>
        </div>
      </div>

      <ContactFormClient />
    </div>
  );
}
