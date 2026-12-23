import type { Metadata } from "next";
import { pageMetadata } from "@/content/LandingPanel/FAQ/faq";
import FAQ from "./FAQ";

export const metadata: Metadata = pageMetadata;

export default function FAQPage() {
  return <FAQ />;
}
