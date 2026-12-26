import type {
  Offer,
  OfferRedemption,
  OwnerPayment,
  PayoutAccount,
  PlatformFee,
  Subscription,
  SubscriptionPlan,
  SupportRequest,
  Withdrawal,
} from "./turf.types";

/** Demo commission. The real rate comes from the Admin commission rules. */
export const COMMISSION_PERCENT = 10;
export const MINIMUM_WITHDRAWAL = 500;
/** Earnings already released before the bookings shown in this demo. */
export const EARLIER_RELEASED_EARNINGS = 68400;

export const OFFERS: Offer[] = [
  { id: "OF-1", code: "WEEKDAY10", title: "10% off weekday slots", groundId: "", discountType: "Percent", discountValue: 10, maximumDiscount: 300, minimumBooking: 1000, redemptionLimit: 50, perUserLimit: 2, startsOn: "2026-12-01", endsOn: "2027-01-31", active: true },
  { id: "OF-2", code: "MORNING200", title: "₹200 off early mornings", groundId: "ground-a", discountType: "Flat", discountValue: 200, maximumDiscount: 200, minimumBooking: 1400, redemptionLimit: 20, perUserLimit: 1, startsOn: "2026-11-01", endsOn: "2026-12-15", active: true },
];

export const OFFER_REDEMPTIONS: OfferRedemption[] = [
  { id: "RD-1", offerId: "OF-1", customer: "Farhan Ali", bookingId: "BK-2110", discount: 300, redeemedOn: "2026-12-19" },
  { id: "RD-2", offerId: "OF-1", customer: "Dev Shah", bookingId: "BK-2124", discount: 140, redeemedOn: "2026-12-23" },
];

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  { id: "starter", name: "Starter", price: 999, months: 1, description: "For a single ground.", benefits: ["1 published ground", "Online and walk-in bookings", "Email support"] },
  { id: "growth", name: "Growth", price: 2499, months: 1, description: "For a growing turf business.", benefits: ["Up to 5 published grounds", "Offers and tournaments", "Earnings reports", "Priority support"] },
  { id: "growth-yearly", name: "Growth Yearly", price: 24990, months: 12, description: "Growth, paid once a year.", benefits: ["Everything in Growth", "12 months for the price of 10"] },
];

export const SUBSCRIPTION: Subscription = { planId: "growth", startsOn: "2026-12-04", endsOn: "2027-01-04" };

export const PLATFORM_FEES: PlatformFee[] = [
  { id: "FEE-12", description: "Tournament listing: New Year 7v7 Cup", amount: 499, dueOn: "2026-12-31" },
  { id: "FEE-11", description: "Tournament listing: Winter 5v5 League", amount: 499, dueOn: "2026-11-30", paidOn: "2026-11-28" },
];

export const OWNER_PAYMENTS: OwnerPayment[] = [
  { id: "PY-902", itemKey: "plan:growth:2026-12-04", description: "Growth plan, 1 month", amount: 2499, method: "Razorpay", status: "Paid", date: "2026-12-04" },
  { id: "PY-901", itemKey: "fee:FEE-11", description: "Tournament listing: Winter 5v5 League", amount: 499, method: "Razorpay", status: "Paid", date: "2026-11-28" },
];

export const PAYOUT_ACCOUNTS: PayoutAccount[] = [
  { id: "PA-1", holder: "Greenfield Pro Arena", maskedNumber: "•••• 4821", ifsc: "DEMO0000001", status: "Verified" },
];

export const WITHDRAWALS: Withdrawal[] = [
  { id: "WD-58", accountId: "PA-1", amount: 12000, requestedOn: "2026-12-23", status: "Pending" },
  { id: "WD-55", accountId: "PA-1", amount: 25000, requestedOn: "2026-12-08", processedOn: "2026-12-10", status: "Completed" },
  { id: "WD-52", accountId: "PA-1", amount: 8000, requestedOn: "2026-11-24", processedOn: "2026-11-25", status: "Rejected", reason: "The account holder name did not match the bank record. The amount was returned to your balance." },
];

export const SUPPORT_CATEGORIES = ["Bookings", "Payments and withdrawals", "Ground approval", "Tournaments", "Subscription", "Something else"];
export const ATTACHMENT_TYPES = ["image/png", "image/jpeg", "image/webp"];
export const ATTACHMENT_MAX_MB = 5;
export const ATTACHMENT_MAX_COUNT = 3;

export const SUPPORT_REQUESTS: SupportRequest[] = [
  {
    id: "SR-77",
    category: "Ground approval",
    subject: "Practice Nets was rejected",
    submittedOn: "2026-12-12",
    status: "In progress",
    attachments: ["lanes.jpg"],
    messages: [
      { author: "You", text: "Can you confirm how many photos you need for the practice lanes?", sentOn: "2026-12-12" },
      { author: "TeamUp Admin", text: "One clear photo of each lane is enough. Please also add a map link before you submit again.", sentOn: "2026-12-13" },
    ],
  },
  {
    id: "SR-70",
    category: "Payments and withdrawals",
    subject: "Withdrawal rejected",
    submittedOn: "2026-11-25",
    status: "Resolved",
    attachments: [],
    messages: [
      { author: "You", text: "Why was my withdrawal of ₹8,000 rejected?", sentOn: "2026-11-25" },
      { author: "TeamUp Admin", text: "The holder name was different from the bank record. It has been corrected and your money is back in your balance.", sentOn: "2026-11-26" },
    ],
  },
];
