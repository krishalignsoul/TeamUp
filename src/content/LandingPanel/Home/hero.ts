import { ASSETS } from "@/constants/assets";

export const hero = {
  fallbackImage: ASSETS.TURFS.PITCHSIDE_ROOFTOP,
  duskImage: ASSETS.HERO.PADEL_DUSK,
  aerialImage: ASSETS.HERO.MULTISPORT_AERIAL,
  imageAlt: "Floodlit sports courts at dusk",
  reservationLabel: "05 / COURT RESERVATIONS",
  ariaLabel: "TeamUp Interactive Hero",
  wordmark: "TEAMUP",
  strokeLabel: "02 / THE FIRST STROKE",
  strokeFirstLine: "Every great",
  strokeSecondLine: "rally starts",
  strokeThirdLine: "somewhere.",
  strokeDescription: "From the first serve to the final point, padel brings people together.",
  courtLabel: "03 / ENTER THE COURT",
  courtFirstLine: "Made for",
  courtSecondLine: "the game.",
  courtDescription: "Floodlit courts and open matches for first-time players and regulars alike.",
  groundsLabel: "04 / THE CLUB GROUNDS",
  chapters: [
    "01 THE FIRST SERVE",
    "02 THE FIRST STROKE",
    "03 ENTER THE COURT",
    "04 THE CLUB GROUNDS",
    "05 PLAY RESERVATIONS",
  ],
  scroll: "SCROLL TO EXPLORE ↓",
  choose: "CHOOSE A COURT ↓",
  replay: "REPLAY INTRO ↑",
  skip: "SKIP INTRODUCTION",
  title: "Your court is waiting.",
  description: "An early morning session or a match after work. Find a time and get playing.",
  findCourt: "Find a court",
  exploreMatches: "Explore matches",
  tagline: "A better way to play.",
  sports: "TURFS • MATCHES • TOURNAMENTS",
} as const;

export const courtLabels = {
  spot: "spot",
  spots: "spots",
  close: "Close match details",
  tonight: "Tonight   /  ",
  of: "of",
  players: "players   ·   ₹",
  each: "each",
  pending: "✓ Awaiting host approval",
  lastSpot: "Request last spot ↗",
  request: "Request a spot ↗",
  preview: "Preview only · No request is sent",
} as const;

export const padelHero = {
  wordmark: "TEAMUP",
  firstChapter: "01 The first serve",
  secondChapter: "02 The court",
  brand: "TeamUp",
  eyebrow: "TeamUp / Sports & community",
  tagline: "A better way to play.",
  book: "Book a turf ↗",
  find: "Find a match ↗",
  firstServe: "01   The first serve",
  scroll: "Scroll to explore ↓",
  skip: "Skip introduction",
} as const;

export const courtMatches = [
  { sport: "Padel", title: "Padel doubles", court: "Blue court", time: "7:30 PM", price: 250, spots: 1, capacity: 4, courtId: "padel" },
  { sport: "Cricket", title: "Box cricket", court: "Green turf", time: "8:00 PM", price: 200, spots: 3, capacity: 10, courtId: "cricket" },
  { sport: "Tennis", title: "Tennis doubles", court: "Orange court", time: "8:30 PM", price: 300, spots: 2, capacity: 4, courtId: "tennis" },
  { sport: "Football", title: "5-a-side football", court: "Football turf", time: "9:00 PM", price: 200, spots: 1, capacity: 10, courtId: "football" },
] as const;
