import type { Metadata } from "next";
import Link from "next/link";
import {
  getGalleryImages,
  getMusicTracks,
  getPublishedThoughts,
  getSiteSettings,
} from "@/services/firestore";
import { formatShortDate } from "@/lib/utils/format";
import { Reveal } from "@/components/shared/Reveal";
import { MusicCardCover } from "@/components/shared/MusicCardCover";
import { HandwritingGreeting, HandwritingUnderline } from "@/components/shared/HandwritingGreeting";
import { BoilingDoodle, InkArrowNote } from "@/components/shared/HandwrittenDoodle";
import { NameStorySection } from "@/components/shared/NameStorySection";
import { TetSpringBranchSeal } from "@/components/shared/TetDecorations";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Góc riêng — nhuthang.me",
  description: "Vài dòng tâm sự sau giờ trực, những bức ảnh gom nhặt và playlist hay nghe.",
};

export default async function MeHomePage() {
  const [thoughts, tracks, galleryImages, settings] = await Promise.all([
    getPublishedThoughts("all", 3),
    getMusicTracks(5),
    getGalleryImages(4),
    getSiteSettings(),
  ]);

  const noteColors = [
    { cls: "bg-[#FFF3BF]", rot: "-rotate-1" },
    { cls: "bg-[#D9EBFF]", rot: "rotate-[1.5deg]" },
    { cls: "bg-[#FFE2EC]", rot: "-rotate-[1.5deg]" },
  ];

  const isTet = (settings.tetMode || "off") !== "off";

  return (
    <div className="flex flex-col gap-12">
      <section className="flex flex-col gap-3 pt-2">
        <div className="flex flex-wrap items-center gap-3">
          <HandwritingGreeting text={isTet ? "chúc mừng năm mới," : "xin chào,"} />
          {isTet ? <TetSpringBranchSeal /> : <BoilingDoodle kind="coffee" always />}
        </div>
        <h1 className="m-0 font-display font-bold text-[36px] sm:text-[44px] leading-[1.15] tracking-[-0.02em]">
          Góc nhỏ sau giờ làm
        </h1>
        <p
          className="m-0 max-w-[600px] text-[17px] leading-[1.7]"
          style={{ color: "var(--mut)" }}
        >
          Nơi mình cất lại vài dòng tâm sự vụn vặt, mấy tấm ảnh chụp vội và những playlist hay bật lúc đêm muộn.
        </p>
        <div className="pt-1">
          <InkArrowNote label="đọc chậm một chút" direction="down" />
        </div>
      </section>

      {/* Name story */}
      <Reveal delay={20}>
        <NameStorySection />
      </Reveal>

      {/* Personal Thoughts */}
      <Reveal delay={40}>
        <section className="flex flex-col gap-[18px]">
          <div className="flex flex-wrap gap-3 justify-between items-end">
            <div className="flex flex-col gap-1.5">
              <span className="font-mono-code font-semibold text-[13px]" style={{ color: "var(--acc)" }}>
                TÂM SỰ
              </span>
              <h2 className="m-0 font-display font-bold text-[30px] leading-[1.3]">Vài dòng sau giờ trực</h2>
              <HandwritingUnderline width={160} />
            </div>
            <Link href="/thoughts">Đọc hết →</Link>
          </div>

          {thoughts.length === 0 ? (
            <div
              className="rounded-[14px] p-6 text-sm"
              style={{ background: "var(--surf)", border: "1px solid var(--line)", color: "var(--mut)" }}
            >
              Chưa có note tâm sự nào được công khai.
            </div>
          ) : (
            <div className="flex flex-wrap gap-6">
              {thoughts.map((note, idx) => {
                const styleCfg = noteColors[idx % noteColors.length];
                return (
                  <div key={note.id} className="flex-[1_1_260px]">
                    <div className="relative w-full max-w-[300px] mx-auto mt-3.5 mb-2.5">
                      <Link
                        href={`/thoughts/${note.id}`}
                        className={`${styleCfg.cls} ${styleCfg.rot} sticky-hover font-hand relative block text-[#2A2620] no-underline hover:no-underline pt-[28px] px-[24px] pb-[30px] rounded-[2px_2px_26px_2px] text-[19px] leading-[30px]`}
                      >
                        <span className="block text-[16px] text-[#7A6320]">
                          {formatShortDate(note.createdAt)}
                        </span>
                        <span className="line-clamp-4">
                          {note.content.replace(/\*\*([^*]+)\*\*/g, "$1")}
                        </span>
                      </Link>
                      <div aria-hidden="true" className="sticky-tape" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </Reveal>

      {/* Âm nhạc */}
      {settings.showMusic !== false && (
        <Reveal delay={60}>
          <section className="flex flex-col gap-6">
            <div className="flex flex-wrap gap-3 items-end justify-between">
              <div className="flex flex-col gap-1.5">
                <span
                  className="font-mono text-[11px] font-medium tracking-[0.08em]"
                  style={{ color: "var(--acc)" }}
                >
                  ÂM NHẠC
                </span>
                <h2 className="m-0 font-display font-bold text-[30px] leading-[1.3]">
                  Đang nghe gì
                </h2>
                <HandwritingUnderline width={120} />
              </div>
              <Link href="/music">Mở playlist →</Link>
            </div>

            {tracks.length === 0 ? (
              <div
                className="rounded-[14px] p-6 text-sm"
                style={{ background: "var(--surf)", border: "1px solid var(--line)", color: "var(--mut)" }}
              >
                Chưa có bài nhạc nào trong kho.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                {tracks.map((track, idx) => (
                  <a
                    key={track.id}
                    href={track.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex flex-col gap-2.5 no-underline hover:no-underline"
                    style={{ color: "inherit" }}
                  >
                    <div className="transition-transform duration-300 group-hover:-translate-y-1">
                      <MusicCardCover
                        source={track.source}
                        gradientIndex={idx}
                        coverUrl={track.coverUrl}
                        title={track.title}
                      />
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <span className="text-[14px] font-semibold truncate group-hover:underline">
                        {track.title}
                      </span>
                      <span className="text-[12px] truncate" style={{ color: "var(--mut)" }}>
                        {track.mood || (track.source === "spotify" ? "Spotify" : "YouTube")}
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            )}
          </section>
        </Reveal>
      )}

      {/* Thư viện ảnh */}
      {settings.showGallery !== false && (
        <Reveal delay={80}>
          <section className="flex flex-col gap-6">
            <div className="flex flex-wrap gap-3 items-end justify-between">
              <div className="flex flex-col gap-1.5">
                <span
                  className="font-mono text-[11px] font-medium tracking-[0.08em]"
                  style={{ color: "var(--acc)" }}
                >
                  KHOẢNH KHẮC
                </span>
                <h2 className="m-0 font-display font-bold text-[30px] leading-[1.3]">
                  Thư viện ảnh
                </h2>
                <HandwritingUnderline width={125} />
              </div>
              <Link href="/gallery">Xem tất cả →</Link>
            </div>

            {galleryImages.length === 0 ? (
              <div
                className="rounded-[14px] p-6 text-sm"
                style={{ background: "var(--surf)", border: "1px solid var(--line)", color: "var(--mut)" }}
              >
                Chưa có ảnh nào trong thư viện.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-2">
                {galleryImages.map((img, idx) => {
                  const rotClasses = [
                    "-rotate-2",
                    "rotate-[1.5deg]",
                    "-rotate-1",
                    "-rotate-[1.5deg]",
                  ];
                  const rot = rotClasses[idx % rotClasses.length];
                  const isVideo =
                    Boolean(img.mimeType?.startsWith("video/")) ||
                    /\.(mp4|webm|mov|ogv)(\?|#|$)/i.test(img.url || "");
                  const previewUrl =
                    isVideo && img.url && !img.url.includes("#")
                      ? `${img.url}#t=0.001`
                      : img.url;
                  return (
                    <Link
                      key={img.id}
                      href="/gallery"
                      className={`relative block bg-[#FDFCF8] p-3 pb-5 rounded-[4px] border border-[#E5E2D9] shadow-[0_6px_18px_rgba(15,23,42,0.08)] transition-transform duration-300 hover:rotate-0 hover:-translate-y-1 no-underline hover:no-underline ${rot}`}
                    >
                      <div aria-hidden="true" className="sticky-tape" />
                      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-[#E5E2D9]">
                        {isVideo ? (
                          <>
                            <video
                              src={previewUrl}
                              muted
                              loop
                              playsInline
                              preload="metadata"
                              className="w-full h-full object-cover"
                            />
                            <span
                              aria-hidden="true"
                              className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold text-white bg-black/65 backdrop-blur-sm"
                            >
                              ▶ Video
                            </span>
                          </>
                        ) : (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={img.url}
                            alt={img.caption || img.name}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        )}
                      </div>
                      <div className="mt-3 flex items-baseline justify-between gap-2">
                        <span className="font-hand text-[18px] leading-tight text-[#2A2620] truncate">
                          {img.caption || img.name.replace(/\.[^/.]+$/, "")}
                        </span>
                        <span className="font-mono text-[11px] text-[#7A6320] shrink-0">
                          {formatShortDate(img.createdAt)}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        </Reveal>
      )}
    </div>
  );
}
