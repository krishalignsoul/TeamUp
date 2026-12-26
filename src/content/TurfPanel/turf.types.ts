export type ApprovalStatus = "Pending" | "Approved" | "Rejected";

export interface NavItem {
  id: string;
  label: string;
  href: string;
  /** Other pages that should keep this menu item highlighted. */
  related?: string[];
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export interface TurfBusiness {
  name: string;
  ownerName: string;
  email: string;
  phone: string;
  address: string;
  approval: ApprovalStatus;
  submittedOn: string;
  reviewedOn?: string;
  rejectionReason?: string;
}

export interface OpeningHours {
  day: string;
  open: number;
  close: number;
  closed: boolean;
}

export interface Ground {
  id: string;
  name: string;
  description: string;
  address: string;
  area: string;
  city: string;
  pincode: string;
  mapsUrl: string;
  sports: string[];
  photos: string[];
  rate: number;
  peakRate: number;
  hours: OpeningHours[];
  approval: ApprovalStatus;
  /** True once a version has been approved, so it stays bookable while an edit is reviewed. */
  published: boolean;
  submittedOn: string;
  rejectionReason?: string;
}

export interface SlotOverride {
  price?: number;
  blocked?: boolean;
  reason?: string;
  added?: boolean;
}

export interface Slot {
  hour: number;
  price: number;
  status: "Open" | "Booked" | "Blocked" | "Past";
  reason?: string;
  bookingId?: string;
}

export interface Refund {
  amount: number;
  status: "Started" | "Completed" | "Return at turf";
}

export interface Booking {
  id: string;
  groundId: string;
  date: string;
  startHour: number;
  hours: number;
  customer: string;
  contact: string;
  channel: "Online" | "Walk-in" | "Owner";
  purpose: "Turf only" | "Match" | "Tournament";
  status: "Confirmed" | "Cancelled";
  subtotal: number;
  discount: number;
  total: number;
  method: string;
  offerCode?: string;
  matchTitle?: string;
  policyVersion: number;
  bookedOn: string;
  cancelledBy?: "Customer" | "Turf Owner";
  cancelReason?: string;
  refund?: Refund;
}

export interface TournamentResult {
  winner: string;
  runnerUp: string;
  notes: string;
}

export interface Tournament {
  id: string;
  title: string;
  sport: string;
  description: string;
  photos: string[];
  registrationOpens: string;
  registrationCloses: string;
  startsOn: string;
  endsOn: string;
  capacity: number;
  entryFee: number;
  approvalRequired: boolean;
  eligibility: string;
  rules: string;
  cancellationTerms: string;
  bookingIds: string[];
  status: "Draft" | "Published" | "Completed" | "Cancelled";
  cancelReason?: string;
  result?: TournamentResult;
}

export interface Entrant {
  id: string;
  tournamentId: string;
  team: string;
  captain: string;
  contact: string;
  players: number;
  submittedOn: string;
  approval: "Pending" | "Approved" | "Declined";
  payment: "Not due" | "Pending" | "Paid" | "Refund started";
  declineReason?: string;
}

export interface Message {
  author: string;
  text: string;
  sentOn: string;
}

export interface Inquiry {
  id: string;
  tournamentId: string;
  name: string;
  subject: string;
  messages: Message[];
}

export interface CancellationRule {
  hoursBefore: number;
  refundPercent: number;
}

export interface PolicyVersion {
  id: string;
  groundId: string;
  version: number;
  status: ApprovalStatus | "Replaced";
  submittedOn: string;
  cancellationRules: CancellationRule[];
  minimumAttendance: number;
  attendanceRefund: number;
  terms: string;
  rejectionReason?: string;
}

export interface HostedMatch {
  id: string;
  groundId: string;
  title: string;
  host: string;
  date: string;
  startHour: number;
  capacity: number;
  confirmed: number;
}

export interface Offer {
  id: string;
  code: string;
  title: string;
  /** Empty means every ground. */
  groundId: string;
  discountType: "Percent" | "Flat";
  discountValue: number;
  maximumDiscount: number;
  minimumBooking: number;
  redemptionLimit: number;
  perUserLimit: number;
  startsOn: string;
  endsOn: string;
  active: boolean;
}

export interface OfferRedemption {
  id: string;
  offerId: string;
  customer: string;
  bookingId: string;
  discount: number;
  redeemedOn: string;
}

export interface TurfReview {
  id: string;
  groundId: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  months: number;
  description: string;
  benefits: string[];
}

export interface Subscription {
  planId: string;
  startsOn: string;
  endsOn: string;
}

export interface PlatformFee {
  id: string;
  description: string;
  amount: number;
  dueOn: string;
  paidOn?: string;
}

export interface OwnerPayment {
  id: string;
  itemKey: string;
  description: string;
  amount: number;
  method: string;
  status: "Paid" | "Failed";
  date: string;
}

export interface PayoutAccount {
  id: string;
  holder: string;
  maskedNumber: string;
  ifsc: string;
  status: "Verified" | "Pending";
}

export interface Withdrawal {
  id: string;
  accountId: string;
  amount: number;
  requestedOn: string;
  processedOn?: string;
  status: "Pending" | "Completed" | "Rejected";
  reason?: string;
}

export interface EarningRow {
  id: string;
  label: string;
  detail: string;
  date: string;
  gross: number;
  refund: number;
  commission: number;
  net: number;
  status: "On hold" | "Available";
}

export interface SupportRequest {
  id: string;
  category: string;
  subject: string;
  submittedOn: string;
  status: "Pending" | "In progress" | "Resolved";
  attachments: string[];
  messages: Message[];
}
