import type { Metadata } from "next";
import { FAQ } from "@/components/LandingPanel/Section/FAQ";

export const metadata: Metadata = {
  title: "FAQ — TeamUp",
  description:
    "Frequently asked questions about TeamUp, joining matches, turf booking, tournaments, payments, and cancellations.",
};

export default function FAQPage() {
  return <FAQ />;
}
