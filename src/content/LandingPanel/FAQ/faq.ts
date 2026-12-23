import type { FAQItemData } from "@/content/LandingPanel/landing.types";

export const FAQ_ITEMS: FAQItemData[] = [
  {
    id: "faq-1",
    category: "About TeamUp",
    question: "What is TeamUp and who is it built for?",
    answer:
      "TeamUp is a sports partner finder and turf discovery platform designed for amateur athletes, weekend players, and local squads. It aims to make finding nearby players, joining open matches, exploring verified turfs, and discovering local tournaments simple and organized. This website is currently an introductory showcase while full platform features are under development.",
  },
  {
    id: "faq-2",
    category: "Joining Matches",
    question: "How will joining a match work on TeamUp?",
    answer:
      "Once the interactive player portal launches, you will be able to browse open matches filtered by sport, skill level, date, and neighborhood, reserve your spot in a squad, and coordinate with fellow players. The match cards on the Home page currently display sample schedules to preview the experience.",
  },
  {
    id: "faq-3",
    category: "Turf Booking",
    question: "Can I book a turf directly through this website right now?",
    answer:
      "Not yet. At this stage, the website showcases sample turf listings, pricing, ratings, and facilities as part of our project introduction. Live slot availability and real-time turf booking will be introduced in a future release.",
  },
  {
    id: "faq-4",
    category: "Tournaments",
    question: "How can teams participate in TeamUp tournaments?",
    answer:
      "In upcoming releases, captains and solo players will be able to register squads for weekend cups and seasonal leagues directly through the platform, view brackets, and track match results. Currently, tournament cards present sample upcoming event formats.",
  },
  {
    id: "faq-5",
    category: "Payments",
    question: "What payment methods are planned for turf bookings and tournament fees?",
    answer:
      "We plan to support secure digital payments including UPI, debit/credit cards, and split-pay options among squad members once the booking engine is live. No payments are collected or processed on this introduction site.",
  },
  {
    id: "faq-6",
    category: "Cancellations & Refunds",
    question: "What will the cancellation and refund policy look like?",
    answer:
      "When live bookings are enabled, cancellations and refunds will follow clear, turf-specific notice windows (for example, full or partial credits for cancellations made well before kickoff, and weather-related rescheduling support). Exact policy terms will be shown before any booking confirmation.",
  },
];

export const faqContent = {
  title: "Frequently Asked Questions",
  description: "Answers to common questions about TeamUp, joining matches, turf discovery, and tournaments.",
  ctaTitle: "Want to explore the showcase?",
  ctaDescription: "Head back to the TeamUp Home page to preview matches, turfs, tournaments, and reviews.",
  home: "Back to Home",
} as const;

export const pageMetadata = {
  title: "FAQ — TeamUp",
  description:
    "Frequently asked questions about TeamUp, joining matches, turf booking, tournaments, payments, and cancellations.",
} as const;
