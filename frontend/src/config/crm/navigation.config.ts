import { CRM_ROUTES } from "@/constants/routes";

export interface CrmNavItem {
  id: string;
  label: string;
  href: string;
  badge?: number;
}

export const crmNavigationConfig: readonly CrmNavItem[] = [
  { id: "dashboard", label: "Dashboard", href: CRM_ROUTES.dashboard },
  { id: "analytics", label: "Analytics", href: CRM_ROUTES.analytics },
  { id: "leads", label: "Leads", href: CRM_ROUTES.leads },
  { id: "deals", label: "Deals", href: CRM_ROUTES.deals },
  { id: "venues", label: "Companies", href: CRM_ROUTES.companies },
  { id: "contacts", label: "Contacts", href: CRM_ROUTES.contacts },
  { id: "calendar", label: "Calendar", href: CRM_ROUTES.calendar },
  { id: "campaigns", label: "Campaigns", href: CRM_ROUTES.campaigns },
  { id: "messages", label: "Messages", href: CRM_ROUTES.messages, badge: 3 },
  { id: "team", label: "Team", href: CRM_ROUTES.team },
  { id: "reports", label: "Reports", href: CRM_ROUTES.reports },
];

export const crmSecondaryNavigation: readonly CrmNavItem[] = [
  { id: "settings", label: "Settings", href: CRM_ROUTES.settings },
  { id: "help", label: "Help Center", href: CRM_ROUTES.help },
];

export const signOutLink = {
  label: "Sign out",
  href: CRM_ROUTES.login,
} as const;
