import type { PayoutAccount, SupportRequest } from "@/content/TurfPanel/turf.types";
import type { WalletEntry } from "./user.types";

export { ATTACHMENT_MAX_COUNT, ATTACHMENT_MAX_MB, ATTACHMENT_TYPES, COMMISSION_PERCENT, MINIMUM_WITHDRAWAL } from "@/content/TurfPanel/business";

export const RAZORPAY = "Razorpay";
export const COINS = "TeamUp coins";

/** Host earnings are not listed here. They are worked out from the matches themselves. */
export const WALLET_ENTRIES: WalletEntry[] = [
  { id: "TX-520", kind: "Booking", title: "Velocity Turf Park, 30 Dec", amount: -1300, pocket: "Razorpay", status: "Completed", date: "2026-12-24", reference: "BK-2142" },
  { id: "TX-516", kind: "Booking", title: "Greenfield Pro Arena, 28 Dec", amount: -1500, pocket: "Razorpay", status: "Completed", date: "2026-12-23", reference: "BK-2140" },
  { id: "TX-511", kind: "Booking", title: "Greenfield Pro Arena, 25 Dec", amount: -3600, pocket: "Razorpay", status: "Completed", date: "2026-12-21", reference: "BK-2120" },
  { id: "TX-504", kind: "Tournament entry", title: "New Year 7v7 Cup", amount: -4000, pocket: "Razorpay", status: "Completed", date: "2026-12-17", reference: "RG-61" },
  { id: "TX-499", kind: "Refund", title: "SmashHub Indoor Complex, 16 Dec", amount: 1050, pocket: "Coins", status: "Completed", date: "2026-12-15", reference: "BK-2095", lines: [{ label: "Paid", value: 1050 }, { label: "Kept by the turf", value: 0 }], note: "Cancelled more than 24 hours before the slot." },
  { id: "TX-495", kind: "Booking", title: "SmashHub Indoor Complex, 16 Dec", amount: -1050, pocket: "Razorpay", status: "Completed", date: "2026-12-14", reference: "BK-2095" },
  { id: "TX-488", kind: "Refund", title: "Rainy Day 5v5, 6 Dec", amount: 750, pocket: "Coins", status: "Completed", date: "2026-12-06", reference: "", note: "The host cancelled the match, so your three places were refunded in full." },
  { id: "TX-470", kind: "Withdrawal", title: "To •••• 7736", amount: -600, pocket: "Earnings", status: "Completed", date: "2026-12-18", reference: "" },
];

export const PLAYER_PAYOUTS: PayoutAccount[] = [{ id: "PA-9", holder: "Karan Joshi", maskedNumber: "•••• 7736", ifsc: "DEMO0000002", status: "Verified" }];

export const PLAYER_SUPPORT_CATEGORIES = ["Bookings", "Matches", "Tournaments", "Payments and refunds", "My account", "Something else"];

export const PLAYER_SUPPORT: SupportRequest[] = [
  {
    id: "SR-81", category: "Payments and refunds", subject: "When do refunds arrive?", submittedOn: "2026-12-15", status: "Resolved", attachments: [],
    messages: [
      { author: "You", text: "I cancelled a badminton slot. When will I get my money back?", sentOn: "2026-12-15" },
      { author: "TeamUp Admin", text: "Your refund of ₹1,050 is already in your wallet as coins. You can use them for any booking.", sentOn: "2026-12-15" },
    ],
  },
];
