import type { NextConfig } from "next";
import { LANDING_ROUTES } from "./src/constants/routes";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/LandingPanel", destination: LANDING_ROUTES.home, permanent: false },
      { source: "/LandingPanel/about", destination: LANDING_ROUTES.about, permanent: false },
      { source: "/LandingPanel/contact", destination: LANDING_ROUTES.contact, permanent: false },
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
