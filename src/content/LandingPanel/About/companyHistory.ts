import type { HistoryMilestone } from "@/content/LandingPanel/landing.types";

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

export const historySection = {
  eyebrow: "Journey & Roadmap",
  title: "Company History",
  description: "How the TeamUp idea started, the coordination challenges it aims to solve, our development journey, and future goals (editable placeholder milestones).",
} as const;
