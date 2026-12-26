import { ASSETS } from "@/constants/assets";
import type { SportCategory } from "@/content/LandingPanel/landing.types";

export const SPORT_CATEGORIES: SportCategory[] = [
  { id: "football", name: "Football", sports: ["Football"], ground: ASSETS.GROUNDS.FOOTBALL, gear: ASSETS.GEAR.FOOTBALL },
  { id: "cricket", name: "Cricket", sports: ["Cricket", "Box Cricket"], ground: ASSETS.GROUNDS.CRICKET, gear: ASSETS.GEAR.CRICKET },
  { id: "badminton", name: "Badminton", sports: ["Badminton"], ground: ASSETS.GROUNDS.BADMINTON, gear: ASSETS.GEAR.BADMINTON },
  { id: "basketball", name: "Basketball", sports: ["Basketball"], ground: ASSETS.GROUNDS.BASKETBALL, gear: ASSETS.GEAR.BASKETBALL },
  { id: "volleyball", name: "Volleyball", sports: ["Volleyball"], ground: ASSETS.GROUNDS.VOLLEYBALL, gear: ASSETS.GEAR.VOLLEYBALL },
  { id: "other", name: "Other sports", sports: [], ground: ASSETS.GROUNDS.OTHER, gear: ASSETS.GEAR.TENNIS },
];

export const sportsSection = {
  title: "Find Your Sport. Find Your Ground.",
  description: "The lights are on. Pick a court to see where you can play.",
  turf: "turf listed",
  turfs: "turfs listed",
  none: "No turfs listed yet",
} as const;
