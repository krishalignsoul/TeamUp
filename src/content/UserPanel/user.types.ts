import type { Booking, CancellationRule, Message, OpeningHours, Tournament } from "@/content/TurfPanel/turf.types";

export interface PastTournament {
  title: string;
  date: string;
  winner?: string;
}

/** A ground a player can book. */
export interface Venue {
  id: string;
  turfName: string;
  name: string;
  description: string;
  address: string;
  area: string;
  city: string;
  mapsUrl: string;
  sports: string[];
  photos: string[];
  rate: number;
  peakRate: number;
  hours: OpeningHours[];
  cancellationRules: CancellationRule[];
  terms: string;
  pastTournaments: PastTournament[];
}

export interface PlayerBooking extends Booking {
  /** The answer to "Will you create a match?" at checkout. */
  plansMatch: boolean;
  matchId?: string;
}

export type MatchVisibility = "Everyone" | "Friends" | "Invited players";

export interface Match {
  id: string;
  title: string;
  sport: string;
  groundId: string;
  /** Only known for matches this player hosts. */
  bookingId?: string;
  date: string;
  startHour: number;
  hours: number;
  hostId: string;
  hostPlays: boolean;
  capacity: number;
  fee: number;
  visibility: MatchVisibility;
  description: string;
  whatsappUrl: string;
  status: "Open" | "Cancelled";
  cancelReason?: string;
}

/** One place in a match. Guests each hold a place of their own. */
export interface MatchSpot {
  id: string;
  matchId: string;
  name: string;
  /** The TeamUp member who holds the place, or who brought the guest. */
  memberId: string;
  isGuest: boolean;
  contact?: string;
  approval: "Pending" | "Approved" | "Declined";
  payment: "Not due" | "Due" | "Paid" | "Refunded";
  status: "Active" | "Withdrawn" | "Removed";
  refund?: number;
  requestedOn: string;
}

export interface PlayerTournament extends Tournament {
  venueId: string;
  /** Teams that already have a confirmed place, without this player's own entry. */
  confirmedTeams: string[];
  entry: "Register" | "Inquiry only";
  minimumPlayers: number;
  maximumPlayers: number;
}

export interface Registration {
  id: string;
  tournamentId: string;
  team: string;
  players: string[];
  contact: string;
  submittedOn: string;
  approval: "Pending" | "Approved" | "Declined";
  payment: "Not due" | "Pending" | "Paid" | "Refunded";
  status: "Active" | "Cancelled";
  refund?: number;
  history: { text: string; on: string }[];
}

export interface TournamentQuestion {
  id: string;
  tournamentId: string;
  messages: Message[];
}

export interface Member {
  id: string;
  name: string;
  username: string;
  area: string;
  sports: string[];
  visibility: "Everyone" | "Friends" | "Hidden";
}

export type FriendStatus = "Friends" | "Sent" | "Received";

export interface Invitation {
  id: string;
  direction: "Received" | "Sent";
  memberId: string;
  kind: "Match" | "Tournament";
  eventId: string;
  note: string;
  sentOn: string;
  status: "Pending" | "Accepted" | "Declined";
}

export interface WalletEntry {
  id: string;
  kind: "Booking" | "Match place" | "Tournament entry" | "Refund" | "Host earnings" | "Withdrawal";
  title: string;
  /** Money in is positive, money out is negative. One coin is worth one rupee. */
  amount: number;
  /** Which balance it moves. Card payments through Razorpay do not touch the wallet. */
  pocket: "Coins" | "Earnings" | "Razorpay";
  status: "Completed" | "On hold" | "Pending" | "Failed";
  date: string;
  /** The booking, match or registration behind it. */
  reference: string;
  lines?: { label: string; value: number }[];
  note?: string;
}

export interface Profile {
  name: string;
  username: string;
  email: string;
  mobile: string;
  birthDate: string;
  gender: string;
  city: string;
  area: string;
  sports: string[];
  visibility: Member["visibility"];
}
