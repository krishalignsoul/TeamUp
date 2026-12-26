import { ASSETS } from "@/constants/assets";
import type { SportCategoryId } from "@/content/LandingPanel/landing.types";

/** The big ball beside the heading follows the chosen sport. */
export const HOST_GEAR: Partial<Record<SportCategoryId, string>> = {
  football: ASSETS.GEAR.CLAY_FOOTBALL,
  cricket: ASSETS.GEAR.CLAY_CRICKET,
  badminton: ASSETS.GEAR.CLAY_BADMINTON,
  basketball: ASSETS.GEAR.CLAY_BASKETBALL,
  volleyball: ASSETS.GEAR.CLAY_VOLLEYBALL,
};

export const hostMatch = {
  title: "Have a Game in Mind? Make It Happen.",
  description: "Choose the sport, the turf and the squad size. Try it here and watch your match take shape.",
  sport: "Sport",
  turf: "Turf",
  anyTurf: "Turf to be chosen",
  players: "Player limit",
  fee: "Fee per player",
  less: "Lower",
  more: "Raise",
  match: "match",
  free: "Free to join",
  each: "per player",
  places: "places",
  you: "You",
  preview: "Preview only. Nothing is saved.",
  cta: "Host a Match",
  after: "Once your match is up",
  steps: [
    { id: "invite", title: "Invite friends", description: "Share it with your regular group first." },
    { id: "manage", title: "Manage who's in", description: "Approve players until the squad is full." },
    { id: "coordinate", title: "Keep everyone in step", description: "One place for the time, the turf and the plan." },
  ],
} as const;
