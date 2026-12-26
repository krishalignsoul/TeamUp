import type { Metadata } from "next";
import { Suspense } from "react";
import AuthCard, { type AuthScreen } from "@/app/crm/Auth/AuthCard";
import { login } from "@/content/crm/Auth/login";
import { forgotPassword, resetPassword } from "@/content/crm/Auth/passwordRecovery";
import { register } from "@/content/crm/Auth/register";
import { otp } from "@/content/crm/Auth/verifyOtp";

type Props = {
  searchParams: Promise<{ auth?: string | string[] }>;
};

const TITLES: Record<AuthScreen, string> = {
  login: login.pageTitle,
  register: register.pageTitle,
  "forgot-password": forgotPassword.pageTitle,
  "reset-password": resetPassword.pageTitle,
  "verify-otp": otp.pageTitle,
};

async function getScreen({ searchParams }: Props): Promise<AuthScreen> {
  const { auth } = await searchParams;
  return typeof auth === "string" && Object.hasOwn(TITLES, auth) ? (auth as AuthScreen) : "login";
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: TITLES[await getScreen(props)] };
}

async function AuthContent(props: Props) {
  return <AuthCard initial={await getScreen(props)} />;
}

export default function CrmPage(props: Props) {
  return (
    <Suspense fallback={null}>
      <AuthContent {...props} />
    </Suspense>
  );
}
