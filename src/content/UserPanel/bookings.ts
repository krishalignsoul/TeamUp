import { BOOKINGS } from "@/content/TurfPanel/bookings";
import type { PlayerBooking } from "./user.types";
import { PROFILE } from "./people";

const mine = { customer: PROFILE.name, contact: PROFILE.mobile, channel: "Online", status: "Confirmed", discount: 0, method: "Razorpay", policyVersion: 1 } as const;

/** The slot rules players see at checkout. */
export const HOLD_MINUTES = 10;
export const MAXIMUM_HOURS = 3;
export const BOOKING_DAYS = 14;

export const PLAYER_BOOKINGS: PlayerBooking[] = [
  // The Friday match is the same booking the turf owner sees
  ...BOOKINGS.filter((item) => item.id === "BK-2120").map((item): PlayerBooking => ({ ...item, plansMatch: true, matchId: "MT-1" })),
  { ...mine, id: "BK-2140", groundId: "ground-b", date: "2026-12-28", startHour: 19, hours: 1, purpose: "Match", subtotal: 1500, total: 1500, bookedOn: "2026-12-23", plansMatch: true },
  { ...mine, id: "BK-2142", groundId: "velocity-turf-park", date: "2026-12-30", startHour: 7, hours: 1, purpose: "Turf only", subtotal: 1300, total: 1300, bookedOn: "2026-12-24", plansMatch: false },
  { ...mine, id: "BK-2090", groundId: "ground-a", date: "2026-12-13", startHour: 19, hours: 1, purpose: "Match", subtotal: 1800, total: 1800, bookedOn: "2026-12-08", plansMatch: true, matchId: "MT-0", matchTitle: "Sunday Seven", policyVersion: 2 },
  { ...mine, id: "BK-2095", groundId: "smashhub-indoor-complex", date: "2026-12-16", startHour: 20, hours: 1, purpose: "Turf only", subtotal: 1050, total: 1050, bookedOn: "2026-12-14", plansMatch: false, status: "Cancelled", cancelledBy: "Customer", cancelReason: "Change of plan", refund: { amount: 1050, status: "Completed" } },
];

/** Other people's bookings, which only show here as taken slots. */
export const TAKEN_SLOTS = BOOKINGS.filter((item) => item.id !== "BK-2120");
