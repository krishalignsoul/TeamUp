import { SPORT_CATEGORIES } from "@/content/LandingPanel/Home/sports";
import type { PublicMatch, PublicTurf, SportCategoryId } from "@/content/LandingPanel/landing.types";
import { formatDay } from "@/lib/turfPanel";

export const openPlaces = (item: { capacity: number; confirmed: number }) => Math.max(item.capacity - item.confirmed, 0);

export function getMatchStatus(match: PublicMatch) {
  const open = openPlaces(match);
  if (open === 0) return "Full";
  return open <= 2 ? "Almost full" : "Open";
}

export function getCategoryId(sport: string): SportCategoryId {
  return SPORT_CATEGORIES.find((category) => category.sports.includes(sport))?.id ?? "other";
}

export const playsCategory = (turf: PublicTurf, categoryId: string) => turf.sports.some((sport) => getCategoryId(sport) === categoryId);

export const getAreas = (items: { area: string }[]) => [...new Set(items.map((item) => item.area))].sort();

/** "Fri, 25 Dec" */
export const formatShortDay = (date: string) => formatDay(date).replace(/ \d{4}$/, "");
