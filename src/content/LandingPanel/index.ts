import { ASSETS } from "@/constants/assets";

export const headerContent = {
  logo: ASSETS.BRAND.MARK,
  navigation: "Primary Navigation",
  login: "Log in",
  signup: "Sign up",
  brand: "TeamUp",
  logoAlt: "TeamUp logo",
  openMenu: "Open navigation menu",
  closeMenu: "Close navigation menu",
} as const;

export const networkContent = {
  offline: "You appear to be offline. Some features may be unavailable until your connection returns.",
} as const;

export const navigationLabels = {
  faq: "FAQ",
  blog: "Blog",
  contact: "Contact Us",
  about: "About Us",
  home: "Home",
  login: "Login",
  signup: "Sign Up",
} as const;

export const siteMetadata = {
  title: "TeamUp — Find Your Game. Book the Turf. Play Tonight.",
  description:
    "Book turfs, jump into random matches, or enter tournaments — solo or with your whole squad on TeamUp.",
} as const;
