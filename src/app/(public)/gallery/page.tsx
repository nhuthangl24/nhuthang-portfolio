import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getGalleryImages, getSiteSettings } from "@/services/firestore";
import { GalleryClient } from "@/components/public/GalleryClient";
import { HandwritingUnderline } from "@/components/shared/HandwritingGreeting";
import { BoilingDoodle } from "@/components/shared/HandwrittenDoodle";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Thư viện ảnh & video",
  description: "Khoảnh khắc phòng server, clip ngắn thường ngày và những chuyến đi.",
};

export default async function GalleryPage() {
  const settings = await getSiteSettings();
  if (settings.showGallery === false) {
    notFound();
  }
  const images = await getGalleryImages();

  return (
    <>
      <div className="flex flex-col gap-1.5">
        <span
          className="font-mono-code font-semibold text-[13px]"
          style={{ color: "var(--acc)" }}
        >
          KHOẢNH KHẮC
        </span>
        <div className="flex items-center gap-3">
          <h1 className="m-0 font-display font-bold text-[36px] sm:text-[44px] leading-[1.2] tracking-[-0.01em]">
            Thư viện ảnh &amp; video
          </h1>
          <BoilingDoodle kind="sparkle" always />
        </div>
        <HandwritingUnderline width={165} />
      </div>

      <GalleryClient images={images} />
    </>
  );
}
