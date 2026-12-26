import { ASSETS } from "@/constants/assets";

export const STEPS = [
  { id: "discover", title: "Discover", description: "Find your preferred sport and a turf that suits you." },
  { id: "book", title: "Book", description: "Reserve a playing slot that fits your day." },
  { id: "connect", title: "Connect", description: "Find players, or join a match you're eligible for." },
  { id: "play", title: "Play", description: "Enjoy the game and leave with new teammates." },
];

export const introduction = {
  title: "Four steps from idea to kickoff.",
} as const;

/** Who each part of the platform is for. */
export const CAPABILITIES = [
  { id: "discovery", title: "Easy turf discovery", description: "Approved turfs by sport and area, with prices up front.", player: true, host: true, owner: false },
  { id: "booking", title: "Organized booking", description: "Slots, prices and turf policies kept in one place.", player: true, host: true, owner: true },
  { id: "network", title: "Player networking", description: "Meet people who play your sport near you.", player: true, host: true, owner: false },
  { id: "matches", title: "Match management", description: "Set the squad size, the fee and who gets in.", player: false, host: true, owner: false },
  { id: "tournaments", title: "Tournament discovery", description: "Dates, fees and open team places at a glance.", player: true, host: false, owner: true },
  { id: "community", title: "One sports community", description: "Players, hosts and turfs on the same page.", player: true, host: true, owner: true },
];

export const whyTeamUp = {
  title: "Everything Sports Needs. One Connected Platform.",
  description: "Players, hosts and turf owners each get what they need, and it all works together.",
  choose: "I'm a",
  player: "player",
  host: "match host",
  owner: "turf owner",
  no: "Not part of this role",
  nextTitle: "What we want to build next",
  nextNote: "Planned ideas. None of these are available yet.",
  next: [
    "Turfs near you",
    "Matches picked for your sports",
    "Saved turfs and matches",
    "Match reminders",
    "A calendar of your games",
    "Tournament leaderboards",
    "Rewards for inviting friends",
  ],
} as const;

export const closing = {
  image: ASSETS.TURFS.PITCHSIDE_ROOFTOP,
  title: "Great Games Begin With Great Connections.",
  description:
    "Whether you're a player looking for teammates, a host ready to organize a match or a turf owner looking to grow your business, TeamUp brings everyone together.",
  cta: "Join TeamUp",
} as const;
