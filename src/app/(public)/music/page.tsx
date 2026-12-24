import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getMusicTracks, getSiteSettings } from "@/services/firestore";
import { MusicPlayerClient } from "@/components/public/MusicPlayerClient";
import { HandwritingUnderline } from "@/components/shared/HandwritingGreeting";
import { BoilingDoodle } from "@/components/shared/HandwrittenDoodle";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Âm nhạc",
  description: "Playlist Spotify và YouTube nghe lúc cấu hình mạng và trực đêm.",
};

export default async function MusicPage() {
  const settings = await getSiteSettings();
  if (settings.showMusic === false) {
    notFound();
  }
  const tracks = await getMusicTracks();

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <span
          className="font-mono-code font-semibold text-[13px]"
          style={{ color: "var(--acc)" }}
        >
          ÂM NHẠC
        </span>
        <div className="flex items-center gap-3">
          <h1 className="m-0 font-display font-bold text-[36px] sm:text-[44px] leading-[1.2] tracking-[-0.01em]">
            Đang nghe gì
          </h1>
          <BoilingDoodle kind="coffee" always />
        </div>
        <HandwritingUnderline width={140} />
        <span style={{ color: "var(--mut)", fontSize: 17, lineHeight: 1.7 }}>
          Vài playlist hay bật lúc gõ lệnh và trực đêm.
        </span>
      </div>

      <MusicPlayerClient tracks={tracks} />
    </>
  );
}
