"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { BOOKINGS } from "@/content/TurfPanel/bookings";
import {
  OFFER_REDEMPTIONS,
  OFFERS,
  OWNER_PAYMENTS,
  PAYOUT_ACCOUNTS,
  PLATFORM_FEES,
  SUBSCRIPTION,
  SUPPORT_REQUESTS,
  WITHDRAWALS,
} from "@/content/TurfPanel/business";
import { GROUNDS, SLOT_OVERRIDES, TURF_BUSINESS } from "@/content/TurfPanel/grounds";
import { POLICY_VERSIONS } from "@/content/TurfPanel/policies";
import { ENTRANTS, INQUIRIES, TOURNAMENTS } from "@/content/TurfPanel/tournaments";
import type { Booking } from "@/content/TurfPanel/turf.types";
import { getBalances, getEarningRows } from "@/lib/turfPanel";

function useTurfDataState() {
  const [business, setBusiness] = useState(TURF_BUSINESS);
  const [grounds, setGrounds] = useState(GROUNDS);
  const [slotOverrides, setSlotOverrides] = useState(SLOT_OVERRIDES);
  const [bookings, setBookings] = useState(BOOKINGS);
  const [policies, setPolicies] = useState(POLICY_VERSIONS);
  const [tournaments, setTournaments] = useState(TOURNAMENTS);
  const [entrants, setEntrants] = useState(ENTRANTS);
  const [inquiries, setInquiries] = useState(INQUIRIES);
  const [offers, setOffers] = useState(OFFERS);
  const [subscription, setSubscription] = useState(SUBSCRIPTION);
  const [fees, setFees] = useState(PLATFORM_FEES);
  const [payments, setPayments] = useState(OWNER_PAYMENTS);
  const [payoutAccounts, setPayoutAccounts] = useState(PAYOUT_ACCOUNTS);
  const [withdrawals, setWithdrawals] = useState(WITHDRAWALS);
  const [supportRequests, setSupportRequests] = useState(SUPPORT_REQUESTS);
  const [toast, setToast] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 4500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const earningRows = getEarningRows(bookings, tournaments, entrants, grounds);
  const balances = getBalances(earningRows, withdrawals, payments);

  const cancelTournament = (tournamentId: string, reason: string) => {
    setTournaments((prev) =>
      prev.map((item) => (item.id === tournamentId ? { ...item, status: "Cancelled", cancelReason: reason } : item)),
    );
    setEntrants((prev) =>
      prev.map((item) =>
        item.tournamentId === tournamentId && item.payment !== "Refund started"
          ? { ...item, payment: item.payment === "Paid" ? "Refund started" : "Not due" }
          : item,
      ),
    );
  };

  /** An owner cancellation always refunds the full amount and cancels the linked event. */
  const cancelBooking = (booking: Booking, reason: string) => {
    setBookings((prev) =>
      prev.map((item) =>
        item.id === booking.id
          ? {
              ...item,
              status: "Cancelled",
              cancelledBy: "Turf Owner",
              cancelReason: reason,
              refund:
                item.total > 0
                  ? { amount: item.total, status: item.channel === "Online" ? "Started" : "Return at turf" }
                  : undefined,
            }
          : item,
      ),
    );

    const linked = tournaments.find((item) => item.bookingIds.includes(booking.id));
    if (linked?.status === "Published") cancelTournament(linked.id, reason);
    if (linked?.status === "Draft") {
      setTournaments((prev) =>
        prev.map((item) =>
          item.id === linked.id ? { ...item, bookingIds: item.bookingIds.filter((id) => id !== booking.id) } : item,
        ),
      );
    }
  };

  return {
    business, setBusiness,
    grounds, setGrounds,
    slotOverrides, setSlotOverrides,
    bookings, setBookings,
    policies, setPolicies,
    tournaments, setTournaments,
    entrants, setEntrants,
    inquiries, setInquiries,
    offers, setOffers,
    redemptions: OFFER_REDEMPTIONS,
    subscription, setSubscription,
    fees, setFees,
    payments, setPayments,
    payoutAccounts, setPayoutAccounts,
    withdrawals, setWithdrawals,
    supportRequests, setSupportRequests,
    earningRows, balances,
    cancelBooking, cancelTournament,
    toast, notify: setToast,
  };
}

const TurfDataContext = createContext<ReturnType<typeof useTurfDataState> | null>(null);

export default function TurfDataProvider({ children }: { children: React.ReactNode }) {
  const value = useTurfDataState();
  return <TurfDataContext.Provider value={value}>{children}</TurfDataContext.Provider>;
}

export function useTurfData() {
  const value = useContext(TurfDataContext);
  if (!value) throw new Error("useTurfData must be used inside TurfDataProvider.");
  return value;
}
