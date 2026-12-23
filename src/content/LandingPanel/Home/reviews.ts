import { ASSETS } from "@/constants/assets";
import type { ReviewItem } from "@/content/LandingPanel/landing.types";

export const PLAYER_REVIEWS: ReviewItem[] = [
  {
    id: "rev-1",
    playerName: "Aarav Mehta",
    role: "Midfielder • Bengaluru",
    sport: "Football",
    rating: 5,
    review:
      "Sample review: Finding 13 reliable players for a Thursday night 7v7 used to take hours of WhatsApp chasing. TeamUp brings the whole squad and turf discovery into one clean flow.",
    avatarUrl: ASSETS.REVIEWS.PLAYER_1,
    isSample: true,
  },
  {
    id: "rev-2",
    playerName: "Priya Nair",
    role: "Doubles Player • Kochi",
    sport: "Badminton",
    rating: 5,
    review:
      "Sample review: Having skill-matched badminton partners and clear court facility details makes planning after-work games effortless.",
    avatarUrl: ASSETS.REVIEWS.PLAYER_2,
    isSample: true,
  },
  {
    id: "rev-3",
    playerName: "Rohan Deshmukh",
    role: "All-Rounder • Pune",
    sport: "Cricket",
    rating: 5,
    review:
      "Sample review: Weekend box cricket matches are so much easier to organize when everyone can see the turf location, player count, and timing upfront.",
    avatarUrl: ASSETS.REVIEWS.PLAYER_3,
    isSample: true,
  },
  {
    id: "rev-4",
    playerName: "Sneha Kulkarni",
    role: "Captain • Mumbai",
    sport: "Football",
    rating: 4,
    review:
      "Sample review: Local knockout tournaments with transparent prize pools and entry fees are exactly what amateur squads need to stay competitive.",
    avatarUrl: ASSETS.REVIEWS.PLAYER_4,
    isSample: true,
  },
  {
    id: "rev-5",
    playerName: "Vikram Singh",
    role: "Goalkeeper • Delhi NCR",
    sport: "Football",
    rating: 5,
    review:
      "Sample review: Knowing which turfs have floodlights, parking, and FIFA-grade grass before stepping out saves our group from last-minute surprises.",
    avatarUrl: ASSETS.REVIEWS.PLAYER_5,
    isSample: true,
  },
  {
    id: "rev-6",
    playerName: "Ananya Rao",
    role: "Weekend Runner & Player • Hyderabad",
    sport: "Badminton",
    rating: 5,
    review:
      "Sample review: New to the city and looking for active sports communities — TeamUp is built for players who just want to show up and play.",
    avatarUrl: ASSETS.REVIEWS.PLAYER_6,
    isSample: true,
  },
];

export const reviewSection = {
  title: "Player Reviews",
  description: "Drag to spin the ring, or hover any player's photo to read their review.",
  sample: "Sample Reviews",
} as const;
