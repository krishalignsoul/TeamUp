import { ASSETS } from "@/constants/assets";
import type { SocialLinkItem } from "@/content/LandingPanel/landing.types";

export const SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: "instagram",
    name: "Instagram",
    url: process.env.NEXT_PUBLIC_INSTAGRAM_URL || null,
    statusLabel: "Unavailable (Placeholder)",
  },
  {
    id: "twitter",
    name: "Twitter / X",
    url: process.env.NEXT_PUBLIC_TWITTER_URL || null,
    statusLabel: "Unavailable (Placeholder)",
  },
];

export const footerContent = {
  logo: ASSETS.BRAND.MARK,
  year: 2026,
  wordmark: "TEAMUP",
  logoAlt: "TeamUp logo",
  brand: "TeamUp",
  headingFirstLine: "Where Players Meet,",
  headingSecondLine: "Games Begin.",
  description: "Find your game, book local turfs, and play with your squad.",
  platform: "Platform",
  company: "Company",
  connect: "Connect",
  copyright: "TeamUp. All rights reserved.",
  tagline: "Sports Partner Finder & Turf Discovery",
} as const;
