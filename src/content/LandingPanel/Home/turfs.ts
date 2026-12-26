import { TurfItem } from "@/content/LandingPanel/landing.types";
import { ASSETS } from "@/constants/assets";

export const FEATURED_TURFS: TurfItem[] = [
  {
    id: "greenfield-pro-arena",
    name: "Greenfield Pro Arena",
    location: "Indiranagar, Bengaluru",
    address: "Sample Street 12, Indiranagar, Bengaluru (Demo Listing)",
    sports: ["Football", "Box Cricket"],
    pricePerHour: 1400,
    currency: "₹",
    rating: 4.8,
    reviewCount: 124,
    facilities: ["FIFA-Grade Turf", "LED Floodlights", "Free Parking", "Drinking Water"],
    imageUrl: ASSETS.TURFS.GREENFIELD_ARENA,
    description:
      "Sample listing: A floodlit 7v7 football and box cricket venue built for smooth evening sessions and weekend squad matches.",
    timings: "5:00 AM – 11:30 PM",
    surfaceType: "50mm FIFA Quality Pro Artificial Grass",
  },
  {
    id: "pitchside-rooftop-turf",
    name: "PitchSide Rooftop Turf",
    location: "Koramangala, Bengaluru",
    address: "Sample Avenue 45, Koramangala, Bengaluru (Demo Listing)",
    sports: ["Box Cricket", "Football"],
    pricePerHour: 1200,
    currency: "₹",
    rating: 4.7,
    reviewCount: 98,
    facilities: ["Rooftop Breeze", "Shock-Absorbent Mat", "Changing Rooms", "Equipment Rental"],
    imageUrl: ASSETS.TURFS.PITCHSIDE_ROOFTOP,
    description:
      "Sample listing: Open-air rooftop turf overlooking the skyline with crisp pitch markings, protective netting, and bright overhead floodlights.",
    timings: "6:00 AM – 11:00 PM",
    surfaceType: "High-Density Multi-Sport Artificial Turf",
  },
  {
    id: "smashhub-indoor-complex",
    name: "SmashHub Indoor Complex",
    location: "HSR Layout, Bengaluru",
    address: "Sample Sector 3, HSR Layout, Bengaluru (Demo Listing)",
    sports: ["Badminton", "Table Tennis"],
    pricePerHour: 750,
    currency: "₹",
    rating: 4.9,
    reviewCount: 156,
    facilities: ["BWF Wooden Courts", "Anti-Glare Lighting", "Air Conditioning", "Locker Rooms"],
    imageUrl: ASSETS.TURFS.SMASHHUB_INDOOR,
    description:
      "Sample listing: Dedicated indoor badminton complex featuring cushioned wooden subflooring, high ceilings, and tournament-grade lighting.",
    timings: "5:30 AM – 10:30 PM",
    surfaceType: "Cushioned Teakwood + BWF Synthetic Mat",
  },
  {
    id: "velocity-turf-park",
    name: "Velocity Turf Park",
    location: "Whitefield, Bengaluru",
    address: "Sample Tech Park Road, Whitefield, Bengaluru (Demo Listing)",
    sports: ["Football", "Cricket"],
    pricePerHour: 1300,
    currency: "₹",
    rating: 4.8,
    reviewCount: 112,
    facilities: ["5v5 & 7v7 Pitches", "LED Floodlights", "Dugout Seating", "Parking"],
    imageUrl: ASSETS.TURFS.VELOCITY_PARK,
    description:
      "Sample listing: High-energy neighborhood turf park with dual 5v5 pitches, shaded dugouts, and crisp night floodlights.",
    timings: "5:00 AM – 11:00 PM",
    surfaceType: "50mm Pro Shock-Pad Artificial Turf",
  },
];

export const turfBooking = {
  title: "The Perfect Place to Play.",
  description: "Approved turfs with clear prices, so you know what you're paying before you pick up your kit.",
  viewAll: "View all turfs",
  areaLabel: "Filter turfs by area",
  keysLabel: "Pick a key to open its ground",
  emptyTitle: "The first turfs are on their way",
  emptyDescription: "Turfs show up here once they are approved. Create an account and you'll be ready when they do.",
  emptyAction: "Create an account",
} as const;
