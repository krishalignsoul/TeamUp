import CompanyHistory from "@/components/LandingPanel/Section/About/CompanyHistory";
import CompanyIntro from "@/components/LandingPanel/Section/About/CompanyIntro";
import OurTeam from "@/components/LandingPanel/Section/About/OurTeam";

export default function AboutUs() {
  return (
    <>
      <CompanyIntro />
      <OurTeam />
      <CompanyHistory />
    </>
  );
}
