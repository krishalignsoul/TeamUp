export const LANDING_ROUTES = {
  home: "/",
  recentMatches: "/#recent-matches",
  turfBooking: "/#turf-booking",
  tournaments: "/#tournaments",
  squadUp: "/#squad-up",
  playerReviews: "/#player-reviews",
  demo: "/LandingPanel/demo",
  faq: "/LandingPanel/faq",
  blog: "/LandingPanel/blog",
  blogDetails: (slug: string) => `/LandingPanel/blog/${slug}`,
  contact: "/LandingPanel/contact-us",
  about: "/LandingPanel/about-us",
  login: "/LandingPanel/login",
  signup: "/LandingPanel/signup",
} as const;

export const ROUTES = LANDING_ROUTES;

export const CRM_ROUTES = {
  root: "/crm",
  login: "/CRM/Auth",
  register: "/crm/register",
  registerPage: "/CRM/register",
  forgotPassword: "/crm/forgot-password",
  forgotPasswordPage: "/CRM/Auth/forgot-password",
  resetPassword: "/crm/reset-password",
  resetPasswordPage: "/CRM/Auth/reset-password",
} as const;
