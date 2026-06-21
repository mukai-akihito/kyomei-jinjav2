import type { PrayerStar } from "@/types";

const STORAGE_KEY = "kyomei-jinja-prayers";

export function loadPrayers(): PrayerStar[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PrayerStar[]) : [];
  } catch {
    return [];
  }
}

export function savePrayers(prayers: PrayerStar[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prayers));
}
