const VN_TZ = "Asia/Ho_Chi_Minh";

function getVnDateParts(date?: Date | string | null): {
  day: string;
  month: string;
  year: string;
} | null {
  const d =
    date instanceof Date
      ? date
      : typeof date === "string" && date.trim()
        ? new Date(date)
        : null;
  if (!d || Number.isNaN(d.getTime())) return null;

  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: VN_TZ,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(d);

  const day = parts.find((p) => p.type === "day")?.value || "";
  const month = parts.find((p) => p.type === "month")?.value || "";
  const year = parts.find((p) => p.type === "year")?.value || "";
  if (!day || !month || !year) return null;
  return { day, month, year };
}

export function formatShortDate(dateStr?: string | null): string {
  if (!dateStr) return "";
  const p = getVnDateParts(dateStr);
  if (!p) return dateStr.slice(0, 10);
  return `${p.day}/${p.month}`;
}

export function formatFullDate(dateStr?: string | null): string {
  if (!dateStr) return "";
  const p = getVnDateParts(dateStr);
  if (!p) return dateStr.slice(0, 10);
  return `${p.day}/${p.month}/${p.year}`;
}

export function formatDateTime(dateStr?: string | null): string {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: VN_TZ,
    hour: "2-digit",
    minute: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour12: false,
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value || "";
  return `${get("hour")}:${get("minute")} · ${get("day")}/${get("month")}/${get("year")}`;
}

export function formatInputDate(dateStr?: string | null): string {
  const p = getVnDateParts(dateStr || new Date());
  if (!p) return new Date().toISOString().slice(0, 10);
  return `${p.year}-${p.month}-${p.day}`;
}

export function getVietnamYear(): string {
  return getVnDateParts(new Date())?.year || String(new Date().getFullYear());
}

export function slugifyVi(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export function estimateReadingMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

export function getMoodLabel(mood: "vui" | "yen" | "buon"): string {
  switch (mood) {
    case "vui":
      return "Vui";
    case "yen":
      return "Bình yên";
    case "buon":
      return "Hơi buồn";
  }
}
