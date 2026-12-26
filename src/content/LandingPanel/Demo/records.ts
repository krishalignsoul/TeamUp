import { BOOKINGS, HOSTED_MATCHES } from "@/content/TurfPanel/bookings";
import { DEMO_TODAY, GROUNDS, SLOT_OVERRIDES, TURF_BUSINESS, TURF_REVIEWS } from "@/content/TurfPanel/grounds";
import { ENTRANTS, TOURNAMENTS } from "@/content/TurfPanel/tournaments";
import { FEATURED_TURFS } from "@/content/LandingPanel/Home/turfs";
import type { PublicMatch, PublicTournament, PublicTurf } from "@/content/LandingPanel/landing.types";
import { addDays, getDaySlots, isConfirmedEntrant } from "@/lib/turfPanel";

// Stand-in for the database while there is none. It reads the same demo records the Turf Owner
// Panel uses, so what an owner publishes there is what players see here.

const SLOT_DAYS = [0, 1, 2];

const ownerTurfs = GROUNDS.map((ground): PublicTurf => {
  const reviews = TURF_REVIEWS.filter((review) => review.groundId === ground.id);
  return {
    id: ground.id,
    name: `${TURF_BUSINESS.name}, ${ground.name}`,
    area: ground.area,
    city: ground.city,
    address: ground.address,
    sports: ground.sports,
    photo: ground.photos[0],
    description: ground.description,
    hourlyRate: ground.rate,
    approval: ground.approval,
    rating: reviews.length ? reviews.reduce((total, review) => total + review.rating, 0) / reviews.length : undefined,
    reviewCount: reviews.length || undefined,
    openSlots: SLOT_DAYS.flatMap((day) => {
      const date = addDays(DEMO_TODAY, day);
      return getDaySlots(ground, date, SLOT_OVERRIDES, BOOKINGS)
        .filter((slot) => slot.status === "Open")
        .map((slot) => ({ date, hour: slot.hour, price: slot.price }));
    }),
  };
});

// These venues have no reviews or slots on record, so no rating or availability is shown for them
const otherTurfs = FEATURED_TURFS.filter((turf) => turf.name !== TURF_BUSINESS.name).map((turf): PublicTurf => {
  const [area, city] = turf.location.split(", ");
  return {
    id: turf.id,
    name: turf.name,
    area,
    city,
    address: turf.address,
    sports: turf.sports,
    photo: turf.imageUrl,
    description: turf.description.replace("Sample listing: ", ""),
    hourlyRate: turf.pricePerHour,
    approval: "Approved",
  };
});

export const DEMO_TURFS: PublicTurf[] = [...ownerTurfs, ...otherTurfs.reverse()];

const turfFields = (turfId: string) => {
  const turf = DEMO_TURFS.find((item) => item.id === turfId);
  return { turfId, turfName: turf?.name ?? "", turfPhoto: turf?.photo ?? "", area: turf?.area ?? "" };
};

const ownerMatches = HOSTED_MATCHES.map((match): PublicMatch => {
  const booking = BOOKINGS.find((item) => item.matchTitle === match.title && item.date === match.date);
  return {
    ...turfFields(match.groundId),
    id: match.id,
    title: match.title,
    sport: GROUNDS.find((ground) => ground.id === match.groundId)?.sports[0] ?? "",
    date: match.date,
    startHour: match.startHour,
    hours: booking?.hours ?? 1,
    capacity: match.capacity,
    confirmed: match.confirmed,
    host: match.host,
  };
});

export const DEMO_MATCHES: PublicMatch[] = [
  ...ownerMatches,
  { ...turfFields("pitchside-rooftop-turf"), id: "match-2", title: "Weekend Box Cricket Showdown", sport: "Box Cricket", date: addDays(DEMO_TODAY, 1), startHour: 6, hours: 2, fee: 150, capacity: 16, confirmed: 10, host: "Dev Shah" },
  { ...turfFields("smashhub-indoor-complex"), id: "match-6", title: "Morning Doubles Badminton", sport: "Badminton", date: addDays(DEMO_TODAY, 1), startHour: 7, hours: 1, fee: 190, capacity: 4, confirmed: 2, host: "Meera Thomas" },
  { ...turfFields("velocity-turf-park"), id: "match-4", title: "Sunday Morning 5v5", sport: "Football", date: addDays(DEMO_TODAY, 2), startHour: 7, hours: 1, fee: 130, capacity: 10, confirmed: 7, host: "Arjun Prasad" },
  { ...turfFields("smashhub-indoor-complex"), id: "match-3", title: "Mixed Doubles Rally", sport: "Badminton", date: addDays(DEMO_TODAY, 3), startHour: 20, hours: 1, fee: 190, capacity: 4, confirmed: 4, host: "Nisha Kumar" },
];

/** Drafts and cancelled tournaments never leave the owner's panel. */
export const DEMO_TOURNAMENTS: PublicTournament[] = TOURNAMENTS.filter((item) => item.status === "Published").map((item) => {
  const booking = BOOKINGS.find((entry) => item.bookingIds.includes(entry.id));
  const venue = booking ? turfFields(booking.groundId) : undefined;
  return {
    id: item.id,
    title: item.title,
    sport: item.sport,
    photo: item.photos[0],
    description: item.description,
    turfId: venue?.turfId,
    venue: venue?.turfName ?? TURF_BUSINESS.name,
    area: venue?.area ?? "",
    startsOn: item.startsOn,
    endsOn: item.endsOn,
    registrationOpens: item.registrationOpens,
    registrationCloses: item.registrationCloses,
    entryFee: item.entryFee,
    capacity: item.capacity,
    confirmed: ENTRANTS.filter((entrant) => entrant.tournamentId === item.id && isConfirmedEntrant(entrant, item.entryFee)).length,
  };
});
