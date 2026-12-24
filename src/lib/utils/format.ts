import { format, parseISO } from "date-fns";

export function formatShortDate(dateStr?: string | null): string {
  if (!dateStr) return "";
  try {
    const d = parseISO(dateStr);
    return format(d, "dd/MM");
  } catch {
    return dateStr.slice(0, 10);
  }
}

export function formatFullDate(dateStr?: string | null): string {
  if (!dateStr) return "";
  try {
    const d = parseISO(dateStr);
    return format(d, "dd/MM/yyyy");
  } catch {
    return dateStr.slice(0, 10);
  }
}

export function formatInputDate(dateStr?: string | null): string {
  if (!dateStr) return new Date().toISOString().slice(0, 10);
  try {
    const d = parseISO(dateStr);
    return format(d, "yyyy-MM-dd");
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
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
