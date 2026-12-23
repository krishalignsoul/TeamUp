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
