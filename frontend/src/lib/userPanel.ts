import { COMMISSION_PERCENT } from "@/content/UserPanel/account";
import { SLOT_OVERRIDES } from "@/content/TurfPanel/grounds";
import { DEMO_HOUR, DEMO_TODAY } from "@/content/TurfPanel/grounds";
import type { Booking, Ground } from "@/content/TurfPanel/turf.types";
import { matchRules } from "@/content/UserPanel/matches";
import type { Match, MatchSpot, PlayerBooking, PlayerTournament, Registration, Venue, WalletEntry } from "@/content/UserPanel/user.types";
import { getDaySlots, hasEnded, hasStarted, toUtcDate } from "@/lib/turfPanel";

export const venueTitle = (venue?: Venue) => (venue ? `${venue.turfName}, ${venue.name}` : "Ground not found");

export function getInitials(name: string) {
  const [first = "", second = ""] = name.replace(/[()]/g, "").split(" ");
  return `${first[0] ?? ""}${second[0] ?? ""}`.toUpperCase();
}

/** Hours from the demo's fixed moment until a start time. */
export const hoursUntil = (date: string, startHour: number) =>
  (toUtcDate(date).getTime() - toUtcDate(DEMO_TODAY).getTime()) / 3600000 + startHour - DEMO_HOUR;

export function getVenueSlots(venue: Venue, date: string, bookings: Booking[]) {
  const ground: Ground = { ...venue, pincode: "", approval: "Approved", published: true, submittedOn: "" };
  return getDaySlots(ground, date, SLOT_OVERRIDES, bookings);
}

/** What a player gets back when they cancel a whole booking now. */
export function getBookingRefund(booking: PlayerBooking, venue?: Venue) {
  const left = hoursUntil(booking.date, booking.startHour);
  const rules = [...(venue?.cancellationRules ?? [])].sort((a, b) => b.hoursBefore - a.hoursBefore);
  const percent = left <= 0 ? 0 : (rules.find((rule) => left >= rule.hoursBefore)?.refundPercent ?? 0);
  return { percent, amount: Math.round((booking.total * percent) / 100) };
}

/** What a player gets back for one place in a match. */
export function getSpotRefund(match: Match, spot: MatchSpot) {
  if (spot.payment !== "Paid" || match.fee === 0) return 0;
  return hoursUntil(match.date, match.startHour) >= matchRules.cutoffHours ? Math.round((match.fee * matchRules.refundPercent) / 100) : 0;
}

export const isHostSpot = (match: Match, spot: MatchSpot) => spot.memberId === match.hostId && !spot.isGuest;

export const isConfirmedSpot = (match: Match, spot: MatchSpot) =>
  spot.status === "Active" && spot.approval === "Approved" && (match.fee === 0 || spot.payment === "Paid" || isHostSpot(match, spot));

export function getMatchSpots(match: Match, spots: MatchSpot[]) {
  const all = spots.filter((spot) => spot.matchId === match.id);
  const active = all.filter((spot) => spot.status === "Active" && spot.approval !== "Declined" && (match.hostPlays || !isHostSpot(match, spot)));
  const confirmed = active.filter((spot) => isConfirmedSpot(match, spot));
  const unpaid = active.filter((spot) => spot.approval === "Approved" && !isConfirmedSpot(match, spot));
  const waiting = active.filter((spot) => spot.approval === "Pending");
  // Approved places are kept for the player while they pay
  return { all, confirmed, unpaid, waiting, open: Math.max(match.capacity - confirmed.length - unpaid.length, 0) };
}

export function getSpotStatus(match: Match, spot: MatchSpot) {
  if (spot.status !== "Active") return spot.status;
  if (match.status === "Cancelled") return "Match cancelled";
  if (spot.approval === "Pending") return "Waiting for host";
  if (spot.approval === "Declined") return "Declined";
  return isConfirmedSpot(match, spot) ? "Confirmed" : "Payment due";
}

export function getMatchState(match: Match, open: number) {
  if (match.status === "Cancelled") return "Cancelled";
  if (hasEnded(match.date, match.startHour + match.hours)) return "Completed";
  if (hasStarted(match.date, match.startHour)) return "In progress";
  if (open === 0) return "Full";
  return open <= 2 ? "Almost full" : "Open";
}

export function getTournamentState(tournament: PlayerTournament, taken: number) {
  if (tournament.status === "Cancelled") return "Cancelled";
  if (tournament.endsOn < DEMO_TODAY) return "Completed";
  if (tournament.registrationOpens > DEMO_TODAY) return "Opens soon";
  if (tournament.registrationCloses < DEMO_TODAY) return "Registration closed";
  return taken >= tournament.capacity ? "Full" : "Registration open";
}

export function getRegistrationStatus(registration: Registration, tournament?: PlayerTournament) {
  if (registration.status === "Cancelled") return "Cancelled";
  if (registration.approval !== "Approved") return registration.approval === "Pending" ? "Waiting for organizer" : "Declined";
  return tournament && tournament.entryFee > 0 && registration.payment !== "Paid" ? "Payment due" : "Confirmed";
}

/** A host's share is worked out from the places people paid for, and is held until the match is over. */
export function getHostEarnings(matches: Match[], spots: MatchSpot[], hostId: string): WalletEntry[] {
  return matches
    .filter((match) => match.hostId === hostId && match.fee > 0 && match.status === "Open")
    .flatMap((match) => {
      const paid = spots.filter((spot) => spot.matchId === match.id && spot.status === "Active" && spot.payment === "Paid" && !isHostSpot(match, spot)).length;
      if (paid === 0) return [];
      const gross = paid * match.fee;
      const commission = Math.round((gross * COMMISSION_PERCENT) / 100);
      const isReleased = hasEnded(match.date, match.startHour + match.hours);
      return {
        id: `ER-${match.id}`,
        kind: "Host earnings",
        title: match.title,
        amount: gross - commission,
        pocket: "Earnings",
        status: isReleased ? "Completed" : "On hold",
        date: match.date,
        reference: match.id,
        lines: [{ label: `${paid} paid places × ₹${match.fee}`, value: gross }, { label: `TeamUp commission (${COMMISSION_PERCENT}%)`, value: -commission }],
        note: isReleased ? undefined : "Released when the match ends.",
      } satisfies WalletEntry;
    });
}

export function getWallet(entries: WalletEntry[]) {
  const sum = (pocket: WalletEntry["pocket"], statuses: WalletEntry["status"][]) =>
    entries.filter((item) => item.pocket === pocket && statuses.includes(item.status)).reduce((total, item) => total + item.amount, 0);
  return {
    coins: sum("Coins", ["Completed"]),
    held: sum("Earnings", ["On hold"]),
    // A withdrawal leaves the balance as soon as it is requested
    released: sum("Earnings", ["Completed", "Pending"]),
  };
}

/** Teams with a confirmed place, including this player's own. */
export const countTeams = (tournament: PlayerTournament, registrations: Registration[]) =>
  tournament.confirmedTeams.length + registrations.filter((item) => item.tournamentId === tournament.id && getRegistrationStatus(item, tournament) === "Confirmed").length;
