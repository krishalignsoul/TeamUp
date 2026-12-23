import type { Metadata } from "next";
import SignUpForm from "@/components/LandingPanel/Section/Auth/SignUpForm";

export const metadata: Metadata = {
  title: "Sign Up — TeamUp",
  description: "Static Sign Up UI preview for TeamUp.",
};

export default function SignUpPage() {
  return <SignUpForm />;
}
