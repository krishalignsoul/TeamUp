import { TURF_ROUTES } from "@/constants/routes";
import type { NavGroup } from "./turf.types";

export const turfPanel = {
  brand: "TeamUp",
  brandSub: "Turf Owner",
  signOut: "Sign out",
  demoTitle: "Demo data",
  demoNote: "Changes reset when you refresh. No payments or emails are sent.",
} as const;

export const TURF_NAV: NavGroup[] = [
  {
    label: "Overview",
    items: [
      { id: "dashboard", label: "Dashboard", href: TURF_ROUTES.dashboard },
      { id: "turf", label: "Turf Details", href: TURF_ROUTES.turfDetails },
    ],
  },
  {
    label: "Grounds and Bookings",
    items: [
      { id: "grounds", label: "My Grounds", href: TURF_ROUTES.myGrounds, related: [TURF_ROUTES.groundEditor] },
      { id: "slots", label: "Time Slots", href: TURF_ROUTES.timeSlots },
      { id: "bookings", label: "Bookings", href: TURF_ROUTES.bookings, related: [TURF_ROUTES.bookingDetails] },
      { id: "policies", label: "Ground Policies", href: TURF_ROUTES.groundPolicies },
    ],
  },
  {
    label: "Tournaments",
    items: [
      {
        id: "tournaments",
        label: "My Tournaments",
        href: TURF_ROUTES.myTournaments,
        related: [TURF_ROUTES.tournamentEditor, TURF_ROUTES.manageTournament],
      },
    ],
  },
  {
    label: "Business and Finance",
    items: [
      { id: "offers", label: "Offers", href: TURF_ROUTES.offers },
      { id: "reviews", label: "Reviews", href: TURF_ROUTES.reviews },
      { id: "subscription", label: "Subscription", href: TURF_ROUTES.subscription, related: [TURF_ROUTES.payment] },
      { id: "earnings", label: "Earnings", href: TURF_ROUTES.earnings },
      { id: "withdrawals", label: "Withdrawals", href: TURF_ROUTES.withdrawals },
    ],
  },
  {
    label: "Help",
    items: [{ id: "support", label: "Support", href: TURF_ROUTES.support }],
  },
];
