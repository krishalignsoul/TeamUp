import { ROUTES } from "@/constants/routes";

export const FEATURE_MILESTONES = [
  {
    id: "turfs",
    eyebrow: "01 • VENUES & TURFS",
    title: "Find & Book Turfs",
    description:
      "Compare nearby football, box cricket, and badminton venues with clear hourly rates, lighting, and facility details before you step out.",
    cta: "View Turfs",
    href: ROUTES.turfBooking,
  },
  {
    id: "matches",
    eyebrow: "02 • OPEN GAMES",
    title: "Join Open Matches",
    description:
      "Short on players for tonight's game? Browse open matches filtered by sport, timing, and skill level to fill spots effortlessly.",
    cta: "View Matches",
    href: ROUTES.recentMatches,
  },
  {
    id: "tournaments",
    eyebrow: "03 • COMPETITIVE PLAY",
    title: "Compete in Tournaments",
    description:
      "Discover neighborhood knockout cups and weekend leagues with transparent entry fees, schedules, and prize pools.",
    cta: "See Tournaments",
    href: ROUTES.tournaments,
  },
  {
    id: "squad",
    eyebrow: "04 • SQUAD COORDINATION",
    title: "Play With Your Squad",
    description:
      "Invite friends to any turf plan or open match, track who is confirmed, and keep game details organized in one place.",
    cta: "Explore Squads",
    href: ROUTES.squadUp,
  },
];

export const introduction = {
  eyebrow: "Platform Overview",
  title: "Everything You Need to Play",
  description: "How TeamUp simplifies finding local turfs, joining open matches, competing in tournaments, and coordinating with your squad.",
} as const;
