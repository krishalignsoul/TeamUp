import type { Metadata } from "next";
import ContactUs from "@/components/LandingPanel/Section/Contact/ContactUs";

export const metadata: Metadata = {
  title: "Contact Us — TeamUp",
  description: "Contact TeamUp or test the demonstration contact form.",
};

export default function ContactPage() {
  return <ContactUs />;
}
