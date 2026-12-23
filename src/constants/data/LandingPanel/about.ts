import { ASSETS } from "@/constants/routes/LandingPanel/assets";
import type { HistoryMilestone, TeamMember } from "@/constants/data/LandingPanel/landing.types";

export const ABOUT_INTRO = {
  headline: "Built for players who just want to show up and play.",
  description:
    "TeamUp is a sports partner finder and turf discovery project created to simplify how amateur athletes, weekend squads, and local communities organize games.",
  purpose:
    "Many players want to stay active through football, cricket, or badminton, but struggle to find enough teammates or transparent venue information. TeamUp brings partner discovery, match coordination, turf exploration, and tournament updates into one cohesive platform.",
  mission:
    "To make grassroots sports accessible, organized, and social by connecting nearby players with quality local turfs.",
  vision:
    "To become a trusted community hub where any player can find a game, book a court, or join a weekend tournament within minutes.",
};

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: "member-1",
    name: "Team Member 1 (Placeholder)",
    role: "Project Lead & Product",
    bio: "Editable placeholder bio describing product direction and community focus.",
    photoUrl: ASSETS.REVIEWS.PLAYER_1,
    isPlaceholder: true,
  },
  {
    id: "member-2",
    name: "Team Member 2 (Placeholder)",
    role: "Frontend Architecture",
    bio: "Editable placeholder bio covering UI engineering, accessibility, and responsive design.",
    photoUrl: ASSETS.REVIEWS.PLAYER_2,
    isPlaceholder: true,
  },
  {
    id: "member-3",
    name: "Team Member 3 (Placeholder)",
    role: "Backend & Data Planning",
    bio: "Editable placeholder bio covering future PostgreSQL schema and booking workflows.",
    photoUrl: ASSETS.REVIEWS.PLAYER_3,
    isPlaceholder: true,
  },
  {
    id: "member-4",
    name: "Team Member 4 (Placeholder)",
    role: "Community & Partnerships",
    bio: "Editable placeholder bio covering local turf outreach and tournament formats.",
    photoUrl: ASSETS.REVIEWS.PLAYER_4,
    isPlaceholder: true,
  },
];

export const COMPANY_HISTORY: HistoryMilestone[] = [
  {
    id: "hist-1",
    phase: "Phase 1 • The Idea (Placeholder)",
    title: "Identifying the Everyday Coordination Gap",
    description:
      "The TeamUp concept began around a common challenge: organizing a casual turf match often meant chasing players across multiple chat threads and calling venues one by one.",
  },
  {
    id: "hist-2",
    phase: "Phase 2 • Problem Definition (Placeholder)",
    title: "Mapping Player, Turf & Tournament Needs",
    description:
      "We outlined the core workflows needed for grassroots sports—transparent player counts, clear turf pricing and facilities, and structured local tournament listings.",
  },
  {
    id: "hist-3",
    phase: "Phase 3 • Current Stage (Placeholder)",
    title: "Landing Panel Introduction Website",
    description:
      "We built this responsive static showcase using Next.js App Router, TypeScript, and Tailwind CSS to present the TeamUp vision and gather early feedback.",
  },
  {
    id: "hist-4",
    phase: "Future Goal (Placeholder)",
    title: "Live Turf Booking, Player Profiles & Tournaments",
    description:
      "Upcoming milestones include PostgreSQL database integration, user authentication, real-time turf slot booking, and live tournament brackets.",
    isFutureGoal: true,
  },
];
