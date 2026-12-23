import type { Metadata } from "next";
import { pageMetadata } from "@/content/LandingPanel/Auth/login";
import LoginForm from "./LoginForm";

export const metadata: Metadata = pageMetadata;

export default function LoginPage() {
  return <LoginForm />;
}
