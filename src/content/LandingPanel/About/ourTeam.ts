import { ASSETS } from "@/constants/assets";
import type { TeamMember } from "@/content/LandingPanel/landing.types";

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

export const teamSection = {
  eyebrow: "People Behind the Project",
  title: "Our Team",
  description: "Editable placeholder profiles until actual team photos and bios are added.",
  placeholder: "Placeholder Team Profiles",
} as const;
