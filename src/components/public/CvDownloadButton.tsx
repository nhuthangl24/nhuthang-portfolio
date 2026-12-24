"use client";

import React from "react";
import { useToast } from "@/components/shared/ToastProvider";

export function CvDownloadButton({
  cvFileUrl,
  allowDownload,
}: {
  cvFileUrl: string;
  allowDownload: boolean;
}) {
  const { showToast } = useToast();

  if (!allowDownload) return null;

  const handleDownload = async () => {
    if (!cvFileUrl) {
      showToast("No CV PDF uploaded yet.", "info");
      return;
    }
    fetch("/api/public/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "cv_download" }),
    }).catch(() => null);

    window.open(cvFileUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 rounded-[10px] text-[14px] font-semibold cursor-pointer"
      style={{
        background: "var(--acc)",
        color: "var(--on)",
        border: "1px solid var(--acc)",
      }}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
      </svg>
      Download CV (PDF)
    </button>
  );
}
