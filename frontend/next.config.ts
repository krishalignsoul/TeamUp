import type { NextConfig } from "next";
import { CRM_ROUTES, LANDING_ROUTES, TURF_ROUTES } from "./src/constants/routes";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: CRM_ROUTES.login, destination: `${CRM_ROUTES.root}?auth=login` },
      { source: CRM_ROUTES.register, destination: `${CRM_ROUTES.root}?auth=register` },
      { source: CRM_ROUTES.forgotPassword, destination: `${CRM_ROUTES.root}?auth=forgot-password` },
      { source: CRM_ROUTES.resetPassword, destination: `${CRM_ROUTES.root}?auth=reset-password` },
      { source: CRM_ROUTES.verifyOtp, destination: `${CRM_ROUTES.root}?auth=verify-otp` },
    ];
  },
  async redirects() {
    return [
      { source: "/LandingPanel", destination: LANDING_ROUTES.home, permanent: false },
      { source: "/LandingPanel/about", destination: LANDING_ROUTES.about, permanent: false },
      { source: "/LandingPanel/contact", destination: LANDING_ROUTES.contact, permanent: false },
      { source: TURF_ROUTES.root, destination: TURF_ROUTES.dashboard, permanent: false },
    ];
  },
  devIndicators: false,
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    dangerouslyAllowSVG: true,
  },
  turbopack: {
    rules: {
      "globals.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
