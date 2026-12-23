import { ASSETS } from "@/constants/assets";
import type { BlogPost } from "@/content/LandingPanel/landing.types";

export const BLOG_POSTS: BlogPost[] = [
  {
    id: "blog-1",
    slug: "how-to-build-a-reliable-weekend-sports-squad",
    title: "How to Build a Reliable Weekend Sports Squad Without Endless Group Chats",
    shortDescription:
      "Practical tips for organizing 7v7 football and box cricket matches where everyone actually shows up on time.",
    coverImage: ASSETS.TURFS.GREENFIELD_ARENA,
    publishedAt: "May 2026 (Sample)",
    author: "TeamUp Editorial (Sample)",
    readTime: "4 min read",
    category: "Community",
    content: [
      "Every amateur player knows the frustration: a turf slot is booked for 7:30 PM, and by 6:00 PM two players drop out, leaving the organizer scrambling across multiple chat groups.",
      "Building a dependable squad starts with clear expectations. Setting match format, skill level, and turf location upfront helps players commit with confidence before game day.",
      "With TeamUp, the goal is to replace scattered messages with structured open match listings so solo players and partial squads can fill spots quickly and fairly.",
      "Note: This article is sample demonstration content created for the TeamUp introduction showcase.",
    ],
  },
  {
    id: "blog-2",
    slug: "choosing-the-right-turf-surface-for-your-sport",
    title: "Choosing the Right Turf Surface: 3G Grass, Cushioned Mat, or Wooden Court",
    shortDescription:
      "A quick guide to understanding turf surfaces, footwear grip, and lighting before booking your next session.",
    coverImage: ASSETS.TURFS.SMASHHUB_INDOOR,
    publishedAt: "May 2026 (Sample)",
    author: "TeamUp Editorial (Sample)",
    readTime: "5 min read",
    category: "Venues",
    content: [
      "Not every sports surface plays the same. Football and futsal thrive on shock-absorbing 3G synthetic grass, while badminton demands high-grip wooden or BWF-certified synthetic mats.",
      "Before choosing a venue, check whether floodlights are LED anti-glare, whether changing rooms and drinking water are available, and what footwear is recommended to prevent slips.",
      "TeamUp's turf overview cards are designed to surface these essential facility details right alongside hourly pricing so squads can pick the right ground in seconds.",
      "Note: This article is sample demonstration content created for the TeamUp introduction showcase.",
    ],
  },
  {
    id: "blog-3",
    slug: "preparing-your-amateur-team-for-a-knockout-tournament",
    title: "Preparing Your Amateur Team for a Weekend Knockout Tournament",
    shortDescription:
      "From squad rotation to warm-ups and hydration, here is how casual teams can stay sharp in short-format cups.",
    coverImage: ASSETS.TURFS.VELOCITY_PARK,
    publishedAt: "April 2026 (Sample)",
    author: "TeamUp Editorial (Sample)",
    readTime: "4 min read",
    category: "Tournaments",
    content: [
      "Short-format 6v6 football and box cricket tournaments move fast. A single 15-minute match leaves very little room for slow starts or unorganized substitutions.",
      "Assigning clear roles before kickoff, keeping a balanced bench rotation, and arriving 20 minutes early for dynamic warm-ups make a noticeable difference in tournament play.",
      "TeamUp plans to make discovering local knockout cups and tracking tournament schedules effortless for neighborhood teams.",
      "Note: This article is sample demonstration content created for the TeamUp introduction showcase.",
    ],
  },
  {
    id: "blog-4",
    slug: "why-floodlight-evening-games-are-changing-urban-fitness",
    title: "Why Floodlight Evening Games Are Becoming Urban India's Favorite Workout",
    shortDescription:
      "How after-work turf sessions combine cardio, community bonding, and stress relief under the lights.",
    coverImage: ASSETS.TURFS.PITCHSIDE_ROOFTOP,
    publishedAt: "April 2026 (Sample)",
    author: "TeamUp Editorial (Sample)",
    readTime: "3 min read",
    category: "Lifestyle",
    content: [
      "Between busy workdays and warm daytime temperatures, evening floodlight sessions between 7:00 PM and 10:00 PM have become the preferred window for urban athletes.",
      "Playing a 60-minute turf match delivers high-intensity cardio while feeling like social time with friends rather than a routine gym chore.",
      "TeamUp is being built to help newcomers in any city find welcoming evening games within minutes.",
      "Note: This article is sample demonstration content created for the TeamUp introduction showcase.",
    ],
  },
];

export const blogContent = {
  title: "Blog",
  description: "Stories, turf guides, and practical tips for local football, cricket, and badminton players.",
  back: "← Back to Blog",
  notFound: "Article Not Found — TeamUp",
  articleSuffix: "TeamUp Blog",
  readMore: "Read More →",
} as const;

export const pageMetadata = {
  title: "Blog — TeamUp",
  description:
    "Read sample sports community articles, turf guides, and tournament tips on TeamUp.",
} as const;
