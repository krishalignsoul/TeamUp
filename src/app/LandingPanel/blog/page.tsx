import type { Metadata } from "next";
import Blog from "@/components/LandingPanel/Section/Blog/Blog";

export const metadata: Metadata = {
  title: "Blog — TeamUp",
  description:
    "Read sample sports community articles, turf guides, and tournament tips on TeamUp.",
};

export default function BlogPage() {
  return <Blog />;
}
