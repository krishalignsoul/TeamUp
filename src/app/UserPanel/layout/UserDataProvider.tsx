"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { DEMO_TODAY } from "@/content/TurfPanel/grounds";
import { COINS, PLAYER_PAYOUTS, PLAYER_SUPPORT, RAZORPAY, WALLET_ENTRIES } from "@/content/UserPanel/account";
import { PLAYER_BOOKINGS, TAKEN_SLOTS } from "@/content/UserPanel/bookings";
import { INTERESTED, MATCH_SPOTS, MATCHES, matchRules } from "@/content/UserPanel/matches";
import { FRIENDS, INVITATIONS, ME, PROFILE } from "@/content/UserPanel/people";
import { PLAYER_TOURNAMENTS, QUESTIONS, REGISTRATIONS } from "@/content/UserPanel/tournaments";
import type { FriendStatus, Invitation, Match, MatchSpot, PlayerBooking, PlayerTournament, Registration, WalletEntry } from "@/content/UserPanel/user.types";
import { VENUES } from "@/content/UserPanel/venues";
import { formatShortDay } from "@/lib/sports";
import { getBookingRefund, getHostEarnings, getSpotRefund, getWallet, isHostSpot } from "@/lib/userPanel";

export type PayMethod = typeof RAZORPAY | typeof COINS;
export type NewBooking = Pick<PlayerBooking, "groundId" | "date" | "startHour" | "hours" | "total" | "plansMatch">;
export type Guest = { name: string; contact: string };

const venueLabel = (groundId: string, date: string) => `${VENUES.find((venue) => venue.id === groundId)?.turfName}, ${formatShortDay(date)}`;

function useUserDataState() {
  const [profile, setProfile] = useState(PROFILE);
  const [bookings, setBookings] = useState(PLAYER_BOOKINGS);
  const [matches, setMatches] = useState(MATCHES);
  const [spots, setSpots] = useState(MATCH_SPOTS);
  const [interested, setInterested] = useState<string[]>(INTERESTED);
  const [registrations, setRegistrations] = useState(REGISTRATIONS);
  const [questions, setQuestions] = useState(QUESTIONS);
  const [friends, setFriends] = useState<Partial<Record<string, FriendStatus>>>(FRIENDS);
  const [invitations, setInvitations] = useState(INVITATIONS);
  const [entries, setEntries] = useState(WALLET_ENTRIES);
  const [payoutAccounts] = useState(PLAYER_PAYOUTS);
  const [supportRequests, setSupportRequests] = useState(PLAYER_SUPPORT);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const ledger = [...getHostEarnings(matches, spots, ME), ...entries].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  const wallet = getWallet(ledger);

  const addEntry = (entry: Omit<WalletEntry, "id" | "date">) =>
    setEntries((prev) => [{ ...entry, id: `TX-${600 + prev.length}`, date: DEMO_TODAY }, ...prev]);
  const pay = (kind: WalletEntry["kind"], title: string, amount: number, method: PayMethod, reference: string) => {
    if (amount > 0) addEntry({ kind, title, amount: -amount, pocket: method === COINS ? "Coins" : "Razorpay", status: "Completed", reference });
  };
  /** Refunds are always paid in coins. */
  const refund = (title: string, amount: number, paid: number, reference: string, note: string) => {
    if (amount > 0) {
      addEntry({ kind: "Refund", title, amount, pocket: "Coins", status: "Completed", reference, note, lines: [{ label: "Paid", value: paid }, { label: "Kept as a cancellation charge", value: amount - paid }] });
    }
  };

  const placeBooking = (draft: NewBooking, method: PayMethod) => {
    const id = `BK-${2150 + bookings.length}`;
    setBookings((prev) => [
      ...prev,
      {
        ...draft, id, customer: profile.name, contact: profile.mobile, channel: "Online", purpose: draft.plansMatch ? "Match" : "Turf only", status: "Confirmed",
        subtotal: draft.total, discount: 0, method: method === COINS ? "Coins" : method, policyVersion: 1, bookedOn: DEMO_TODAY,
      },
    ]);
    pay("Booking", venueLabel(draft.groundId, draft.date), draft.total, method, id);
    return id;
  };

  const cancelMatch = (match: Match, reason: string) => {
    setMatches((prev) => prev.map((item) => (item.id === match.id ? { ...item, status: "Cancelled", cancelReason: reason } : item)));
    setSpots((prev) =>
      prev.map((spot) => (spot.matchId === match.id && spot.payment === "Paid" && !isHostSpot(match, spot) ? { ...spot, payment: "Refunded", refund: match.fee } : spot)),
    );
  };

  const cancelBooking = (booking: PlayerBooking, reason: string) => {
    const { amount } = getBookingRefund(booking, VENUES.find((venue) => venue.id === booking.groundId));
    setBookings((prev) =>
      prev.map((item) =>
        item.id === booking.id
          ? { ...item, status: "Cancelled", cancelledBy: "Customer", cancelReason: reason, refund: amount > 0 ? { amount, status: "Completed" } : undefined }
          : item,
      ),
    );
    refund(venueLabel(booking.groundId, booking.date), amount, booking.total, booking.id, "You cancelled the booking.");
    const match = matches.find((item) => item.id === booking.matchId);
    if (match?.status === "Open") cancelMatch(match, "The ground booking was cancelled.");
  };

  const makeTurfOnly = (bookingId: string) =>
    setBookings((prev) => prev.map((item) => (item.id === bookingId ? { ...item, plansMatch: false, purpose: "Turf only" } : item)));

  const saveMatch = (match: Match) => {
    const isNew = !matches.some((item) => item.id === match.id);
    setMatches((prev) => (isNew ? [...prev, match] : prev.map((item) => (item.id === match.id ? match : item))));
    if (!isNew) return;
    setBookings((prev) => prev.map((item) => (item.id === match.bookingId ? { ...item, matchId: match.id, matchTitle: match.title, plansMatch: true, purpose: "Match" } : item)));
    setSpots((prev) => [
      ...prev,
      { id: `${match.id}-H`, matchId: match.id, name: profile.name, memberId: ME, isGuest: false, approval: "Approved", payment: "Not due", status: "Active", requestedOn: DEMO_TODAY },
    ]);
  };

  const requestPlaces = (match: Match, isPlaying: boolean, guests: Guest[]) => {
    const base = { matchId: match.id, memberId: ME, approval: "Pending", payment: "Not due", status: "Active", requestedOn: DEMO_TODAY } as const;
    setSpots((prev) => [
      ...prev,
      ...(isPlaying ? [{ ...base, id: `${match.id}-N${prev.length}`, name: profile.name, isGuest: false }] : []),
      ...guests.map((guest, idx) => ({ ...base, id: `${match.id}-N${prev.length + idx + 1}`, name: guest.name, contact: guest.contact, isGuest: true })),
    ]);
  };

  const decidePlaces = (match: Match, ids: string[], isApproved: boolean) =>
    setSpots((prev) =>
      prev.map((spot) =>
        ids.includes(spot.id) ? { ...spot, approval: isApproved ? "Approved" : "Declined", payment: isApproved && match.fee > 0 ? "Due" : "Not due" } : spot,
      ),
    );

  const payPlaces = (match: Match, ids: string[], method: PayMethod) => {
    setSpots((prev) => prev.map((spot) => (ids.includes(spot.id) ? { ...spot, payment: "Paid" } : spot)));
    pay("Match place", match.title, match.fee * ids.length, method, match.id);
  };

  /** The player gives up one place: their own or a guest's. */
  const leavePlace = (match: Match, spot: MatchSpot) => {
    const amount = getSpotRefund(match, spot);
    setSpots((prev) =>
      prev.map((item) => (item.id === spot.id ? { ...item, status: "Withdrawn", payment: item.payment === "Paid" ? "Refunded" : "Not due", refund: amount } : item)),
    );
    if (spot.payment === "Paid") refund(match.title, amount, match.fee, match.id, `${matchRules.refundPercent}% back for a place given up before the cutoff.`);
  };

  /** The host takes someone off the list. They always get everything back. */
  const removePlayer = (match: Match, spot: MatchSpot) =>
    setSpots((prev) =>
      prev.map((item) => (item.id === spot.id ? { ...item, status: "Removed", payment: item.payment === "Paid" ? "Refunded" : "Not due", refund: item.payment === "Paid" ? match.fee : 0 } : item)),
    );

  const register = (tournament: PlayerTournament, team: string, players: string[], contact: string) => {
    const id = `RG-${70 + registrations.length}`;
    setRegistrations((prev) => [
      {
        id, tournamentId: tournament.id, team, players, contact, submittedOn: DEMO_TODAY, status: "Active",
        approval: tournament.approvalRequired ? "Pending" : "Approved",
        payment: tournament.entryFee > 0 && !tournament.approvalRequired ? "Pending" : "Not due",
        history: [{ text: "Registered", on: DEMO_TODAY }],
      },
      ...prev,
    ]);
    return id;
  };
  const updateRegistration = (id: string, change: Partial<Registration>, text: string) =>
    setRegistrations((prev) => prev.map((item) => (item.id === id ? { ...item, ...change, history: [...item.history, { text, on: DEMO_TODAY }] } : item)));
  const payRegistration = (registration: Registration, tournament: PlayerTournament, method: PayMethod) => {
    updateRegistration(registration.id, { payment: "Paid" }, "Entry fee paid");
    pay("Tournament entry", tournament.title, tournament.entryFee, method, registration.id);
  };
  const cancelRegistration = (registration: Registration, tournament: PlayerTournament) => {
    const isPaid = registration.payment === "Paid" && tournament.entryFee > 0;
    const amount = isPaid && tournament.registrationCloses >= DEMO_TODAY ? tournament.entryFee : 0;
    updateRegistration(registration.id, { status: "Cancelled", payment: isPaid ? "Refunded" : registration.payment, refund: amount }, "Withdrawn by you");
    refund(tournament.title, amount, tournament.entryFee, registration.id, "You withdrew before registration closed.");
  };

  const setFriend = (memberId: string, status?: FriendStatus) => setFriends((prev) => ({ ...prev, [memberId]: status }));
  const answerInvitation = (id: string, status: Invitation["status"]) => setInvitations((prev) => prev.map((item) => (item.id === id ? { ...item, status } : item)));

  return {
    me: ME,
    profile, setProfile,
    venues: VENUES,
    bookings, takenSlots: [...TAKEN_SLOTS, ...bookings],
    placeBooking, cancelBooking, makeTurfOnly,
    matches, spots, saveMatch, cancelMatch, requestPlaces, decidePlaces, payPlaces, leavePlace, removePlayer,
    interested, setInterested,
    tournaments: PLAYER_TOURNAMENTS, registrations, register, updateRegistration, payRegistration, cancelRegistration,
    questions, setQuestions,
    friends, setFriend, invitations, setInvitations, answerInvitation,
    ledger, wallet, addEntry, payoutAccounts,
    supportRequests, setSupportRequests,
    toast, notify: setToast,
  };
}

const UserDataContext = createContext<ReturnType<typeof useUserDataState> | null>(null);

export default function UserDataProvider({ children }: { children: React.ReactNode }) {
  const value = useUserDataState();
  return <UserDataContext.Provider value={value}>{children}</UserDataContext.Provider>;
}

export function useUserData() {
  const value = useContext(UserDataContext);
  if (!value) throw new Error("useUserData must be used inside UserDataProvider.");
  return value;
}
