import { FEATURED_TURFS } from "@/content/LandingPanel/Home/turfs";
import { createOpeningHours, GROUNDS, TURF_BUSINESS } from "@/content/TurfPanel/grounds";
import { POLICY_VERSIONS } from "@/content/TurfPanel/policies";
import { TOURNAMENTS } from "@/content/TurfPanel/tournaments";
import { DEMO_TODAY } from "@/content/TurfPanel/grounds";
import type { Venue } from "./user.types";

const STANDARD_RULES = [
  { hoursBefore: 24, refundPercent: 100 },
  { hoursBefore: 6, refundPercent: 50 },
  { hoursBefore: 0, refundPercent: 0 },
];

// Approved grounds from the Turf Owner Panel, so an owner and a player see the same slots
const ownerVenues = GROUNDS.filter((ground) => ground.approval === "Approved").map((ground): Venue => {
  const policy = POLICY_VERSIONS.find((item) => item.groundId === ground.id && item.status === "Approved");
  return {
    ...ground,
    turfName: TURF_BUSINESS.name,
    cancellationRules: policy?.cancellationRules ?? STANDARD_RULES,
    terms: policy?.terms ?? "",
    pastTournaments:
      ground.id === "ground-a"
        ? TOURNAMENTS.filter((item) => item.endsOn < DEMO_TODAY).map((item) => ({ title: item.title, date: item.endsOn, winner: item.result?.winner }))
        : [],
  };
});

const otherVenues = FEATURED_TURFS.filter((turf) => turf.name !== TURF_BUSINESS.name).map((turf): Venue => {
  const [area, city] = turf.location.split(", ");
  return {
    id: turf.id,
    turfName: turf.name,
    name: "Main Ground",
    description: turf.description.replace("Sample listing: ", ""),
    address: turf.address,
    area,
    city,
    mapsUrl: `https://maps.google.com/?q=${encodeURIComponent(`${area} ${city}`)}`,
    sports: turf.sports,
    photos: [turf.imageUrl],
    rate: turf.pricePerHour,
    peakRate: turf.pricePerHour + 300,
    hours: createOpeningHours(6, 23),
    cancellationRules: STANDARD_RULES,
    terms: "Wear the right shoes for the surface. Leave the ground when your slot ends.",
    pastTournaments: [],
  };
});

export const VENUES: Venue[] = [...ownerVenues, ...otherVenues];
