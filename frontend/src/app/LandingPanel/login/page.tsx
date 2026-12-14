import type { Metadata } from "next";
import LoginForm from "@/components/LandingPanel/Section/Auth/LoginForm";

export const metadata: Metadata = {
  title: "Login — TeamUp",
  description: "Static Login UI preview for TeamUp.",
};

export default function LoginPage() {
  return <LoginForm />;
}
