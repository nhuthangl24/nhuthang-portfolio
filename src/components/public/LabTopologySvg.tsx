import React from "react";

export function LabTopologySvg({
  variant = "diamond",
}: {
  variant?: "diamond" | "line" | "tree" | "branch";
}) {
  if (variant === "line") {
    return (
      <svg width="240" height="120" viewBox="0 0 240 120" aria-hidden="true">
        <path d="M30 60H210" fill="none" style={{ stroke: "var(--mut)" }} strokeWidth="1.5" />
        <circle cx="30" cy="60" r="7" style={{ fill: "var(--acc)" }} />
        <circle cx="90" cy="60" r="7" style={{ fill: "var(--acc)" }} />
        <circle cx="150" cy="60" r="7" style={{ fill: "var(--acc)" }} />
        <circle cx="210" cy="60" r="7" style={{ fill: "var(--acc)" }} />
      </svg>
    );
  }
  if (variant === "tree") {
    return (
      <svg width="240" height="120" viewBox="0 0 240 120" aria-hidden="true">
        <path d="M40 24L120 60L200 24M120 60V104" fill="none" style={{ stroke: "var(--mut)" }} strokeWidth="1.5" />
        <circle cx="120" cy="60" r="7" style={{ fill: "var(--acc)" }} />
        <circle cx="40" cy="24" r="7" style={{ fill: "var(--acc)" }} />
        <circle cx="200" cy="24" r="7" style={{ fill: "var(--acc)" }} />
        <circle cx="120" cy="104" r="7" style={{ fill: "var(--acc)" }} />
      </svg>
    );
  }
  if (variant === "branch") {
    return (
      <svg width="240" height="120" viewBox="0 0 240 120" aria-hidden="true">
        <path d="M40 30L120 60L40 90M120 60H200" fill="none" style={{ stroke: "var(--mut)" }} strokeWidth="1.5" />
        <circle cx="40" cy="30" r="7" style={{ fill: "var(--acc)" }} />
        <circle cx="40" cy="90" r="7" style={{ fill: "var(--acc)" }} />
        <circle cx="120" cy="60" r="7" style={{ fill: "var(--acc)" }} />
        <circle cx="200" cy="60" r="7" style={{ fill: "var(--acc)" }} />
      </svg>
    );
  }
  return (
    <svg width="240" height="120" viewBox="0 0 240 120" aria-hidden="true">
      <path d="M40 60L120 24L200 60L120 96Z" fill="none" style={{ stroke: "var(--mut)" }} strokeWidth="1.5" />
      <circle cx="40" cy="60" r="7" style={{ fill: "var(--acc)" }} />
      <circle cx="120" cy="24" r="7" style={{ fill: "var(--acc)" }} />
      <circle cx="120" cy="96" r="7" style={{ fill: "var(--acc)" }} />
      <circle cx="200" cy="60" r="7" style={{ fill: "var(--acc)" }} />
    </svg>
  );
}
