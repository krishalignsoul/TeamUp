import { navigationLabels } from "@/content/LandingPanel";
import { ROUTES } from "@/constants/routes";

export const CENTER_LINKS = [
  { label: navigationLabels.faq, href: ROUTES.faq },
  { label: navigationLabels.blog, href: ROUTES.blog },
  { label: navigationLabels.contact, href: ROUTES.contact },
  { label: navigationLabels.about, href: ROUTES.about },
];

export const PLATFORM_LINKS = [
  { label: navigationLabels.home, href: ROUTES.home },
  { label: navigationLabels.faq, href: ROUTES.faq },
  { label: navigationLabels.blog, href: ROUTES.blog },
];

export const COMPANY_LINKS = [
  { label: navigationLabels.about, href: ROUTES.about },
  { label: navigationLabels.contact, href: ROUTES.contact },
  { label: navigationLabels.login, href: ROUTES.login },
  { label: navigationLabels.signup, href: ROUTES.signup },
];
