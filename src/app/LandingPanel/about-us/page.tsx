import type { Metadata } from "next";
import CompanyHistory from "./CompanyHistory";
import CompanyIntro from "./CompanyIntro";
import OurTeam from "./OurTeam";

export const metadata: Metadata = {
  title: "About Us — TeamUp",
  description:
    "Learn about TeamUp's mission, vision, team placeholders, and project journey.",
};

export default function AboutPage() {
  return (
    <>
      <CompanyIntro />
      <OurTeam />
      <CompanyHistory />
    </>
  );
}
