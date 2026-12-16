import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  async redirects() {
    return [
      { source: "/LandingPanel", destination: "/home", permanent: true },
      {
        source: "/LandingPanel/:page(faq|blog|contact|about|login|signup)",
        destination: "/:page",
        permanent: true,
      },
      {
        source: "/LandingPanel/blog/:slug",
        destination: "/blog/:slug",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      { source: "/images/:path*", destination: "/LandingPanel/images/:path*" },
      { source: "/videos/:path*", destination: "/LandingPanel/videos/:path*" },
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
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
