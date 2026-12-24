import type { Metadata } from "next";
import { getPublishedThoughts } from "@/services/firestore";
import { ThoughtsClient } from "@/components/public/ThoughtsClient";
import { HandwritingUnderline } from "@/components/shared/HandwritingGreeting";
import { BoilingDoodle } from "@/components/shared/HandwrittenDoodle";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Góc tâm sự",
  description: "Mấy dòng sau giờ trực. Viết cho chính mình, bạn ghé đọc cũng được.",
};

export default async function ThoughtsPage() {
  const thoughts = await getPublishedThoughts("all");

  return (
    <>
      <div className="flex flex-col gap-2">
        <span
          className="font-mono-code font-semibold text-[13px]"
          style={{ color: "var(--acc)" }}
        >
          TÂM SỰ
        </span>
        <div className="flex items-center gap-3">
          <h1 className="m-0 font-display font-bold text-[36px] sm:text-[44px] leading-[1.2] tracking-[-0.01em]">
            Mấy dòng sau giờ trực
          </h1>
          <BoilingDoodle kind="coffee" always />
        </div>
        <HandwritingUnderline width={175} />
        <span style={{ color: "var(--mut)", fontSize: 17, lineHeight: 1.7 }}>
          Viết cho chính mình. Bạn ghé đọc cũng được.
        </span>
      </div>

      <ThoughtsClient thoughts={thoughts} />
    </>
  );
}
