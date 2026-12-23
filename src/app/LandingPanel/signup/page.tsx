import type { Metadata } from "next";
import { pageMetadata } from "@/content/LandingPanel/Auth/signup";
import SignUpForm from "./SignUpForm";

export const metadata: Metadata = pageMetadata;

export default function SignUpPage() {
  return <SignUpForm />;
}
