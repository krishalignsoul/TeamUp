import { DEMO_MATCHES, DEMO_TOURNAMENTS, DEMO_TURFS } from "@/content/LandingPanel/Demo/records";
import { DEMO_TODAY } from "@/content/TurfPanel/grounds";
import type { PublicMatch, PublicTournament, PublicTurf } from "@/content/LandingPanel/landing.types";
import { openPlaces } from "@/lib/sports";
import { hasEnded, hasStarted } from "@/lib/turfPanel";

/**
 * There is no database yet. Development shows labelled demo records; a production build shows
 * empty states, so visitors never see invented turfs or matches. Set SHOW_DEMO_RECORDS=true to
 * show the demo records in production as well.
 *
 * To go live, replace the DEMO_ lists in the three functions below with queries. The sections
 * already have loading, empty and error states around them. Dates are compared with the demo's fixed
 * day (DEMO_TODAY), so swap that for the real date at the same time.
 */
export const SHOWS_DEMO_RECORDS = process.env.NODE_ENV !== "production" || process.env.SHOW_DEMO_RECORDS === "true";

/** Only turfs an Admin has approved are public. */
export async function getTurfs(): Promise<PublicTurf[]> {
  const turfs = SHOWS_DEMO_RECORDS ? DEMO_TURFS : [];
  return turfs.filter((turf) => turf.approval === "Approved");
}

/** Matches that have not started, at turfs that are public, soonest first. */
export async function getUpcomingMatches(): Promise<PublicMatch[]> {
  const turfIds = (await getTurfs()).map((turf) => turf.id);
  const matches = SHOWS_DEMO_RECORDS ? DEMO_MATCHES : [];
  return matches
    .filter((match) => turfIds.includes(match.turfId) && !hasStarted(match.date, match.startHour))
    .sort((a, b) => a.date.localeCompare(b.date) || a.startHour - b.startHour);
}

/** Published tournaments that are not over, soonest first. */
export async function getTournaments(): Promise<PublicTournament[]> {
  const tournaments = SHOWS_DEMO_RECORDS ? DEMO_TOURNAMENTS : [];
  return tournaments.filter((item) => !hasEnded(item.endsOn, 24)).sort((a, b) => a.startsOn.localeCompare(b.startsOn));
}

export function getTournamentStatus(tournament: PublicTournament) {
  if (tournament.startsOn <= DEMO_TODAY) return "In progress";
  if (tournament.registrationOpens > DEMO_TODAY) return "Opens soon";
  if (tournament.registrationCloses < DEMO_TODAY) return "Registration closed";
  return openPlaces(tournament) === 0 ? "Full" : "Registration open";
}
