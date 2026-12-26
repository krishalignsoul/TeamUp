"use client";

import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { CRM_ROUTES } from "@/constants/routes";
import { login } from "@/content/CRM/Auth/login";
import { otp } from "@/content/CRM/Auth/otp";
import { forgotPassword, resetPassword } from "@/content/CRM/Auth/passwordRecovery";
import { register } from "@/content/CRM/Auth/register";
import LoginForm from "./LoginForm";
import OtpForm from "./OtpForm";
import PasswordRecoveryForm from "./PasswordRecoveryForm";
import RegisterForm from "./RegisterForm";

export default function AuthPage() {
  const pathname = usePathname();
  const resetting = pathname === CRM_ROUTES.resetPassword;
  const recovering = resetting || pathname === CRM_ROUTES.forgotPassword;
  const verifyingOtp = pathname === CRM_ROUTES.otp;
  const right = resetting || verifyingOtp || pathname === CRM_ROUTES.register;
  const leftContent = recovering ? forgotPassword : login;
  const rightContent = recovering ? resetPassword : verifyingOtp ? otp : register;
  const current = right ? rightContent : leftContent;
  const card = useRef<HTMLElement>(null);
  const previous = useRef(right);

  useLayoutEffect(() => {
    document.title = current.pageTitle;
    if (previous.current === right || !card.current) return;
    previous.current = right;
    card.current.dataset.motion = right ? "forward" : "back";
    card.current.focus({ preventScroll: true });
  }, [current, right]);

  return (
    <main className="grid min-h-dvh place-items-center bg-[radial-gradient(ellipse_at_18%_22%,color-mix(in_srgb,var(--color-champagne-gold)_15%,transparent),transparent_54%),radial-gradient(ellipse_at_80%_78%,color-mix(in_srgb,var(--color-dark-forest)_7%,transparent),transparent_54%)] bg-background px-5 py-10 sm:px-10">
      <section ref={card} tabIndex={-1} aria-label={current.title} data-register={right} className="crm-auth outline-none @container relative grid w-full max-w-md overflow-hidden rounded-3xl border border-champagne-gold/50 bg-[color-mix(in_srgb,var(--color-white)_94%,var(--color-champagne-gold))] shadow-[0_30px_65px_-24px] shadow-dark-forest/25 md:aspect-[1.64] md:max-w-[min(63vw,72rem)] md:min-w-[42rem] md:items-center md:min-h-[40rem] lg:min-w-[50rem]">
        <div aria-hidden="true" className="crm-sweep col-start-1 row-start-1 bg-primary-gradient md:absolute md:inset-0" />
        <div aria-hidden="true" className="crm-corner absolute inset-0 hidden bg-primary-gradient md:block" />
        <Welcome content={leftContent} active={!right} />
        <Welcome content={rightContent} active={right} />
        <LoginForm active={!right && !recovering} />
        <PasswordRecoveryForm active={!right && recovering} reset={false} />
        <RegisterForm active={right && !recovering && !verifyingOtp} />
        <OtpForm active={verifyingOtp} />
        <PasswordRecoveryForm active={right && recovering} reset />
      </section>
    </main>
  );
}

function Welcome({ content, active }: { content: typeof login | typeof register | typeof forgotPassword | typeof resetPassword | typeof otp; active: boolean }) {
  const alignRight = content === login || content === forgotPassword;

  return (
    <aside inert={!active} className={`row-start-1 col-start-1 px-7 py-8 md:absolute md:inset-0 md:px-[5%] md:pt-[10%] lg:pt-[13%] ${alignRight ? "text-right" : ""}`}>
      <span className="inline-block rounded-full border border-mint/40 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-champagne-gold md:text-[1.25cqw]">
        {content.badge}
      </span>
      <h2 className="mt-3 font-serif text-4xl font-bold leading-[1.04] tracking-tight text-champagne-gold md:mt-[2%] md:text-[4.55cqw]">
        {content.welcome} <em className="md:block">{content.welcomeAccent}</em>
      </h2>
      <p className={`mt-3 max-w-72 text-sm leading-relaxed text-pale-green/90 md:mt-[2%] md:w-[28%] md:text-[max(12px,1.62cqw)] ${alignRight ? "ml-auto" : ""}`}>
        {content.description}
      </p>
    </aside>
  );
}
