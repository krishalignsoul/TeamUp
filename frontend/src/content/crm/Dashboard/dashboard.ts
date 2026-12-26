export interface NavItem {
  id: string;
  label: string;
  badge?: number;
}

export interface RevenuePoint {
  label: string;
  total: number;
  goal: number;
  breakdown: { label: string; amount: number; color: string }[];
}

export interface KpiMetric {
  id: string;
  label: string;
  value: string;
  subtitle: string;
  delta: string;
  tone: "emerald" | "amber";
  sparkline: number[];
}

export interface PipelineStage {
  id: string;
  name: string;
  dotColor: string;
  dealsCount: number;
  amount: string;
  percent: number;
}

export interface MarketItem {
  code: string;
  name: string;
  amount: string;
  share: string;
  percent: number;
}

export const SIDEBAR_PRIMARY_NAV: NavItem[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "analytics", label: "Analytics" },
  { id: "leads", label: "Leads" },
  { id: "deals", label: "Deals" },
  { id: "venues", label: "Companies" },
  { id: "contacts", label: "Contacts" },
  { id: "calendar", label: "Calendar" },
  { id: "campaigns", label: "Campaigns" },
  { id: "messages", label: "Messages", badge: 3 },
  { id: "team", label: "Team" },
  { id: "reports", label: "Reports" },
];

export const SIDEBAR_SECONDARY_NAV: NavItem[] = [
  { id: "settings", label: "Settings" },
  { id: "help", label: "Help Center" },
];

export const DASHBOARD_HEADER = {
  brand: "TeamUp",
  brandSub: "CRM",
  searchPlaceholder: "Search deals, leads, venues...",
  shortcut: "⌘K",
  dateLabel: "Overview — Thursday, December 24",
  greeting: "Hello, Marta",
  summary: "5 deals close this week, worth ₹2,73,350.",
  exportLabel: "Export",
  newDealLabel: "New deal",
  storageLabel: "Cloud Storage",
  storagePercent: 63,
  storageDetail: "6.3 GB of 10 GB used",
  teamCountLabel: "+4",
  avatars: [
    "/LandingPanel/images/reviews/player-1.jpg",
    "/LandingPanel/images/reviews/player-2.jpg",
    "/LandingPanel/images/reviews/player-3.jpg",
  ],
} as const;

export const MONTHLY_REVENUE: RevenuePoint[] = [
  {
    label: "Jan",
    total: 342000,
    goal: 593000,
    breakdown: [
      { label: "Turf Bookings", amount: 185000, color: "var(--color-mint)" },
      { label: "Tournaments", amount: 94000, color: "var(--color-bright-emerald)" },
      { label: "Memberships", amount: 63000, color: "var(--color-champagne-gold)" },
    ],
  },
  {
    label: "Feb",
    total: 378000,
    goal: 593000,
    breakdown: [
      { label: "Turf Bookings", amount: 204000, color: "var(--color-mint)" },
      { label: "Tournaments", amount: 108000, color: "var(--color-bright-emerald)" },
      { label: "Memberships", amount: 66000, color: "var(--color-champagne-gold)" },
    ],
  },
  {
    label: "Mar",
    total: 426000,
    goal: 593000,
    breakdown: [
      { label: "Turf Bookings", amount: 230000, color: "var(--color-mint)" },
      { label: "Tournaments", amount: 122000, color: "var(--color-bright-emerald)" },
      { label: "Memberships", amount: 74000, color: "var(--color-champagne-gold)" },
    ],
  },
  {
    label: "Apr",
    total: 441000,
    goal: 593000,
    breakdown: [
      { label: "Turf Bookings", amount: 241000, color: "var(--color-mint)" },
      { label: "Tournaments", amount: 126000, color: "var(--color-bright-emerald)" },
      { label: "Memberships", amount: 74000, color: "var(--color-champagne-gold)" },
    ],
  },
  {
    label: "May",
    total: 429000,
    goal: 593000,
    breakdown: [
      { label: "Turf Bookings", amount: 232000, color: "var(--color-mint)" },
      { label: "Tournaments", amount: 120000, color: "var(--color-bright-emerald)" },
      { label: "Memberships", amount: 77000, color: "var(--color-champagne-gold)" },
    ],
  },
  {
    label: "Jun",
    total: 416000,
    goal: 593000,
    breakdown: [
      { label: "Turf Bookings", amount: 224000, color: "var(--color-mint)" },
      { label: "Tournaments", amount: 118000, color: "var(--color-bright-emerald)" },
      { label: "Memberships", amount: 74000, color: "var(--color-champagne-gold)" },
    ],
  },
  {
    label: "Jul",
    total: 382000,
    goal: 593000,
    breakdown: [
      { label: "Turf Bookings", amount: 205000, color: "var(--color-mint)" },
      { label: "Tournaments", amount: 109000, color: "var(--color-bright-emerald)" },
      { label: "Memberships", amount: 68000, color: "var(--color-champagne-gold)" },
    ],
  },
  {
    label: "Aug",
    total: 405000,
    goal: 593000,
    breakdown: [
      { label: "Turf Bookings", amount: 218000, color: "var(--color-mint)" },
      { label: "Tournaments", amount: 115000, color: "var(--color-bright-emerald)" },
      { label: "Memberships", amount: 72000, color: "var(--color-champagne-gold)" },
    ],
  },
  {
    label: "Sep",
    total: 452000,
    goal: 593000,
    breakdown: [
      { label: "Turf Bookings", amount: 248000, color: "var(--color-mint)" },
      { label: "Tournaments", amount: 129000, color: "var(--color-bright-emerald)" },
      { label: "Memberships", amount: 75000, color: "var(--color-champagne-gold)" },
    ],
  },
  {
    label: "Oct",
    total: 478000,
    goal: 593000,
    breakdown: [
      { label: "Turf Bookings", amount: 262000, color: "var(--color-mint)" },
      { label: "Tournaments", amount: 138000, color: "var(--color-bright-emerald)" },
      { label: "Memberships", amount: 78000, color: "var(--color-champagne-gold)" },
    ],
  },
  {
    label: "Nov",
    total: 546000,
    goal: 593000,
    breakdown: [
      { label: "Turf Bookings", amount: 301000, color: "var(--color-mint)" },
      { label: "Tournaments", amount: 158000, color: "var(--color-bright-emerald)" },
      { label: "Memberships", amount: 87000, color: "var(--color-champagne-gold)" },
    ],
  },
  {
    label: "Dec",
    total: 232320,
    goal: 593000,
    breakdown: [
      { label: "Turf Bookings", amount: 121200, color: "var(--color-mint)" },
      { label: "Tournaments", amount: 67760, color: "var(--color-bright-emerald)" },
      { label: "Memberships", amount: 43360, color: "var(--color-champagne-gold)" },
    ],
  },
];

export const QUARTERLY_REVENUE: RevenuePoint[] = [
  {
    label: "Q1",
    total: 1146000,
    goal: 1650000,
    breakdown: [
      { label: "Turf Bookings", amount: 619000, color: "var(--color-mint)" },
      { label: "Tournaments", amount: 324000, color: "var(--color-bright-emerald)" },
      { label: "Memberships", amount: 203000, color: "var(--color-champagne-gold)" },
    ],
  },
  {
    label: "Q2",
    total: 1286000,
    goal: 1650000,
    breakdown: [
      { label: "Turf Bookings", amount: 697000, color: "var(--color-mint)" },
      { label: "Tournaments", amount: 364000, color: "var(--color-bright-emerald)" },
      { label: "Memberships", amount: 225000, color: "var(--color-champagne-gold)" },
    ],
  },
  {
    label: "Q3",
    total: 1239000,
    goal: 1650000,
    breakdown: [
      { label: "Turf Bookings", amount: 671000, color: "var(--color-mint)" },
      { label: "Tournaments", amount: 353000, color: "var(--color-bright-emerald)" },
      { label: "Memberships", amount: 215000, color: "var(--color-champagne-gold)" },
    ],
  },
  {
    label: "Q4",
    total: 1256320,
    goal: 1650000,
    breakdown: [
      { label: "Turf Bookings", amount: 684200, color: "var(--color-mint)" },
      { label: "Tournaments", amount: 363760, color: "var(--color-bright-emerald)" },
      { label: "Memberships", amount: 208360, color: "var(--color-champagne-gold)" },
    ],
  },
];

export const QUARTER_TARGET = {
  title: "Quarter target",
  period: "Q4 2026",
  percent: 70.8,
  targetLabel: "of ₹17.8L",
  bookedLabel: "Booked",
  bookedValue: "₹12.6L",
  bookedDelta: "+7.4%",
  remainingLabel: "To go",
  remainingValue: "₹5.21L",
  remainingSub: "22 days left",
} as const;

export const KPI_METRICS: KpiMetric[] = [
  {
    id: "pipeline",
    label: "Open pipeline",
    value: "₹8.48L",
    subtitle: "19 deals · ₹3.95L weighted",
    delta: "+8.4%",
    tone: "emerald",
    sparkline: [22, 28, 25, 34, 31, 42, 39, 46, 51, 48, 56, 62],
  },
  {
    id: "leads",
    label: "New leads",
    value: "26",
    subtitle: "last 30 days",
    delta: "+0.0%",
    tone: "amber",
    sparkline: [26, 24, 28, 25, 29, 24, 27, 26, 28, 25, 27, 26],
  },
  {
    id: "win-rate",
    label: "Win rate",
    value: "72.9%",
    subtitle: "won of closed, 90 days",
    delta: "+9.3%",
    tone: "emerald",
    sparkline: [48, 52, 50, 56, 59, 62, 60, 66, 69, 71, 70, 73],
  },
  {
    id: "avg-deal",
    label: "Average deal",
    value: "₹35,917",
    subtitle: "₹2.06L same days last month",
    delta: "+1.3%",
    tone: "amber",
    sparkline: [32, 35, 31, 34, 33, 36, 35, 34, 37, 35, 36, 38],
  },
];

export const INITIAL_PIPELINE_STAGES: PipelineStage[] = [
  {
    id: "discovery",
    name: "Discovery",
    dotColor: "var(--secondary-text)",
    dealsCount: 6,
    amount: "₹1.76L",
    percent: 62,
  },
  {
    id: "demo",
    name: "Venue demo",
    dotColor: "var(--color-information)",
    dealsCount: 5,
    amount: "₹1.74L",
    percent: 60,
  },
  {
    id: "proposal",
    name: "Proposal sent",
    dotColor: "var(--color-pending)",
    dealsCount: 4,
    amount: "₹2.68L",
    percent: 78,
  },
  {
    id: "negotiation",
    name: "Negotiation",
    dotColor: "var(--color-mint)",
    dealsCount: 4,
    amount: "₹2.30L",
    percent: 71,
  },
];

export const TOP_MARKETS: MarketItem[] = [
  { code: "BL", name: "Bengaluru", amount: "₹13.9L", share: "29%", percent: 84 },
  { code: "MH", name: "Mumbai", amount: "₹8.13L", share: "17%", percent: 52 },
  { code: "DL", name: "Delhi NCR", amount: "₹7.95L", share: "17%", percent: 49 },
  { code: "PN", name: "Pune", amount: "₹6.42L", share: "13%", percent: 41 },
];
