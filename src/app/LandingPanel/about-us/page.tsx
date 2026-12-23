import type { Metadata } from "next";
import { pageMetadata } from "@/content/LandingPanel/About/companyIntro";
import CompanyHistory from "./CompanyHistory";
import CompanyIntro from "./CompanyIntro";
import OurTeam from "./OurTeam";

export const metadata: Metadata = pageMetadata;

export default function AboutPage() {
  return (
    <>
      <CompanyIntro />
      <OurTeam />
      <CompanyHistory />
    </>
  );
}
