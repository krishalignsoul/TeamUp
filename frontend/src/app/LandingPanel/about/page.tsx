import type { Metadata } from "next";
import AboutUs from "@/components/LandingPanel/Section/About/AboutUs";

export const metadata: Metadata = {
  title: "About Us — TeamUp",
  description:
    "Learn about TeamUp's mission, vision, team placeholders, and project journey.",
};

export default function AboutPage() {
  return <AboutUs />;
}
