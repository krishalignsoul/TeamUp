import { ASSETS } from "@/constants/assets";
import type { TournamentItem } from "@/content/LandingPanel/landing.types";

export const UPCOMING_TOURNAMENTS: TournamentItem[] = [
  {
    id: "tourney-1",
    name: "TeamUp Midnight 6v6 Cup",
    sport: "Football",
    date: "May 18 – May 19",
    location: "Greenfield Pro Arena, Indiranagar",
    entryFee: "₹3,000 / team",
    prizeInfo: "₹25,000 Cash + Trophy",
    status: "Upcoming",
    imageUrl: ASSETS.TURFS.GREENFIELD_ARENA,
  },
  {
    id: "tourney-2",
    name: "Corporate Box Cricket League",
    sport: "Cricket",
    date: "June 1 – June 2",
    location: "PitchSide Rooftop Turf, Koramangala",
    entryFee: "₹4,500 / squad",
    prizeInfo: "₹40,000 Prize Pool + Medals",
    status: "Open Soon",
    imageUrl: ASSETS.TURFS.PITCHSIDE_ROOFTOP,
  },
  {
    id: "tourney-3",
    name: "City Smash Doubles Open",
    sport: "Badminton",
    date: "June 15",
    location: "SmashHub Indoor Complex, HSR",
    entryFee: "₹1,200 / pair",
    prizeInfo: "₹15,000 + Pro Gear Kit",
    status: "Featured",
    imageUrl: ASSETS.TURFS.SMASHHUB_INDOOR,
  },
];

export const tournamentSection = {
  eyebrow: "Matchday Calendar",
  title: "Upcoming Tournaments",
  description: "Local knockout cups and weekend leagues for amateur squads.",
  entry: "Entry:",
} as const;
