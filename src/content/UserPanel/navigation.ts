import { USER_ROUTES } from "@/constants/routes";
import type { NavGroup } from "@/content/TurfPanel/turf.types";

export const userPanel = {
  brand: "TeamUp",
  brandSub: "Player",
  signOut: "Sign out",
  demoTitle: "Demo data",
  demoNote: "Changes reset when you refresh. No payments or emails are sent.",
  coins: "coins",
  openMenu: "Open navigation menu",
  closeMenu: "Close navigation menu",
} as const;

export const USER_NAV: NavGroup[] = [
  {
    label: "Discover",
    items: [{ id: "dashboard", label: "Dashboard", href: USER_ROUTES.dashboard }],
  },
  {
    label: "Turf Booking",
    items: [
      { id: "turfs", label: "Book a Ground", href: USER_ROUTES.turfs, related: [USER_ROUTES.turfDetails, USER_ROUTES.checkout] },
      { id: "bookings", label: "My Bookings", href: USER_ROUTES.myBookings, related: [USER_ROUTES.bookingDetails] },
    ],
  },
  {
    label: "Matches",
    items: [
      { id: "matches", label: "Join a Match", href: USER_ROUTES.matches, related: [USER_ROUTES.matchDetails, USER_ROUTES.joinMatch] },
      { id: "my-matches", label: "My Matches", href: USER_ROUTES.myMatches },
      { id: "host", label: "Host a Match", href: USER_ROUTES.host, related: [USER_ROUTES.matchEditor, USER_ROUTES.manageMatch] },
    ],
  },
  {
    label: "Tournaments",
    items: [
      { id: "tournaments", label: "Tournaments", href: USER_ROUTES.tournaments, related: [USER_ROUTES.tournamentDetails] },
      { id: "registrations", label: "My Registrations", href: USER_ROUTES.myRegistrations },
    ],
  },
  {
    label: "Friends",
    items: [
      { id: "friends", label: "Friends", href: USER_ROUTES.friends },
      { id: "invitations", label: "Invitations", href: USER_ROUTES.invitations },
    ],
  },
  {
    label: "Account",
    items: [
      { id: "wallet", label: "Wallet", href: USER_ROUTES.wallet, related: [USER_ROUTES.transactionDetails] },
      { id: "profile", label: "Profile and Support", href: USER_ROUTES.profile },
    ],
  },
];
