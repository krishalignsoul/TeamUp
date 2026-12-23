import { ASSETS } from "@/constants/assets";

export const squadUp = {
  toggleIcon: ASSETS.FIGMA.TOGGLE_ON,
  title: "Games are better with friends.",
  description: "Bring your friends into any turf plan, open match, or tournament team without juggling messy group chats.",
  inviteBenefit: "Invite friends by link or username",
  trackBenefit: "Track who is in and who is still needed",
  detailsBenefit: "Keep match time, venue, and squad details together",
  create: "Create a squad",
  inviteTitle: "Add friends to this game",
  venue: "Greenfield Arena · 7 PM",
  friends: [
    { initials: "AK", name: "Aarav K.", bg: "bg-[#16a34a]", added: true },
    { initials: "RS", name: "Riya S.", bg: "bg-[#2563eb]", added: false },
    { initials: "MP", name: "Meera P.", bg: "bg-[#0f766e]", added: false },
  ],
  games: "Played 6 games together",
  added: "Added",
  invite: "Invite",
  split: "Split cost equally",
  price: "4 players · ₹300 each",
  toggleAlt: "Split cost toggle",
} as const;
