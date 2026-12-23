import type { Metadata } from "next";
import LoginForm from "./LoginForm";

export const metadata: Metadata = {
  title: "Login — TeamUp",
  description: "Static Login UI preview for TeamUp.",
};

export default function LoginPage() {
  return <LoginForm />;
}
