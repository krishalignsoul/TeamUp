import { crmSiteConfig } from "@/config/crm/site.config";

export const crmLayoutContent = {
  brandName: crmSiteConfig.name,
  workspaceLabel: crmSiteConfig.workspace,
  searchPlaceholder: "Search deals, leads, venues...",
  shortcut: "⌘K",
  unreadMessage: "3 unread messages in TeamUp CRM.",
  storage: {
    label: "Cloud Storage",
    percent: 63,
    detail: "6.3 GB of 10 GB used",
  },
  teamCountLabel: "+4",
  avatars: [
    "/LandingPanel/images/reviews/player-1.jpg",
    "/LandingPanel/images/reviews/player-2.jpg",
    "/LandingPanel/images/reviews/player-3.jpg",
  ],
  emptyTitle: "This page is not ready yet",
  emptyText: "It will be added when the Admin Panel pages are built.",
} as const;
