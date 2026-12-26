/*
From Uiverse.io by JohnnyCSilva - https://uiverse.io/JohnnyCSilva/bad-cheetah-74
MIT License, Copyright (c) JohnnyCSilva (João Silva)
*/
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { CRM_ROUTES } from "@/constants/routes";
import { forgotPassword, resetPassword } from "@/content/crm/Auth/passwordRecovery";
import { register } from "@/content/crm/Auth/register";

export default function PasswordRecoveryForm({ active, reset }: { active: boolean; reset: boolean }) {
  const [complete, setComplete] = useState(false);
  const content = reset ? resetPassword : forgotPassword;

  useEffect(() => {
    if (active || !complete) return;
    const timer = window.setTimeout(() => setComplete(false), 400);
    return () => window.clearTimeout(timer);
  }, [active, complete]);

  return (
    <form
      inert={!active}
      aria-hidden={!active}
      data-side={reset ? "right" : "left"}
      method="post"
      className={`relative col-start-1 row-start-2 min-w-0 mx-4 py-10 min-[375px]:mx-7 sm:mx-10 md:row-start-1 md:mx-[5.5%] md:w-[38%] ${reset ? "md:justify-self-end" : "md:justify-self-start"}`}
      onSubmit={(event) => {
        event.preventDefault();
        if (!reset) {
          window.history.pushState(null, "", CRM_ROUTES.resetPassword);
          return;
        }

        const form = event.currentTarget;
        const password = form.elements.namedItem("new-password") as HTMLInputElement;
        const confirm = form.elements.namedItem("confirm-password") as HTMLInputElement;
        if (password.value !== confirm.value) {
          confirm.setCustomValidity(resetPassword.mismatch);
          confirm.reportValidity();
          return;
        }

        form.reset();
        setComplete(true);
      }}
      onInput={(event) => {
        const confirm = event.currentTarget.elements.namedItem("confirm-password");
        if (confirm instanceof HTMLInputElement) confirm.setCustomValidity("");
      }}
    >
      <p className={`text-xs font-bold uppercase tracking-[0.18em] text-emerald ${reset ? "md:text-right" : ""}`}>
        {content.eyebrow}
      </p>
      <h1 className={`mt-1 font-serif text-3xl font-bold leading-tight tracking-tight text-dark-forest md:text-[3.6cqw] ${reset ? "md:text-right" : ""}`}>
        {content.title}
      </h1>
      <p role="status" className="mt-3 text-sm leading-relaxed text-secondary-text">
        {complete ? resetPassword.success : content.note}
      </p>
      {!complete && (
        <>
          <div className="mt-5 space-y-3">
            {reset ? (
              <>
                <PasswordField />
                <PasswordField confirm />
              </>
            ) : (
              <div>
                <label htmlFor="recovery-email" className="block text-sm font-semibold text-heading">
                  {register.email}
                </label>
                <div className="mt-1.5 flex h-[50px] items-center gap-2.5 rounded-[10px] border-[1.5px] border-border bg-white pl-2.5 text-heading transition-colors duration-200 focus-within:border-emerald">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="size-5 shrink-0">
                    <rect x="2" y="4" width="20" height="16" rx="3" />
                    <path d="m3 6 9 7 9-7" />
                  </svg>
                  <input
                    id="recovery-email"
                    name="email"
                    autoComplete="email"
                    required
                    type="email"
                    placeholder={register.emailPlaceholder}
                    className="h-full min-w-0 flex-1 rounded-[10px] bg-transparent pr-2 text-base text-heading outline-none placeholder:text-sm placeholder:text-secondary-text"
                  />
                </div>
              </div>
            )}
          </div>
          <button type="submit" className="mt-5 min-h-12 w-full cursor-pointer rounded-xl bg-button-gradient font-semibold text-white shadow-lg shadow-dark-forest/20 transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald md:h-[5.4cqw] md:text-[max(16px,1.78cqw)]">
            {content.submit}
          </button>
        </>
      )}
      <p className="mt-4 text-center text-sm">
        <Link
          href={CRM_ROUTES.login}
          prefetch={false}
          onNavigate={(event) => {
            event.preventDefault();
            window.history.pushState(null, "", CRM_ROUTES.login);
          }}
          className="font-bold text-emerald hover:underline"
        >
          {content.back}
        </Link>
      </p>
    </form>
  );
}

function PasswordField({ confirm = false }: { confirm?: boolean }) {
  const [showPassword, setShowPassword] = useState(false);
  const id = confirm ? "confirm-password" : "new-password";
  const show = confirm ? resetPassword.showConfirm : resetPassword.show;
  const hide = confirm ? resetPassword.hideConfirm : resetPassword.hide;

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-heading">
        {confirm ? resetPassword.confirm : resetPassword.password}
      </label>
      <div className="mt-1.5 flex h-[50px] items-center gap-2.5 rounded-[10px] border-[1.5px] border-border bg-white pl-2.5 text-heading transition-colors duration-200 focus-within:border-emerald">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-5 shrink-0">
          <rect x="4" y="10" width="16" height="12" rx="2" />
          <path d="M7 10V7a5 5 0 0 1 10 0v3" />
        </svg>
        <input
          id={id}
          name={id}
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          minLength={8}
          required
          placeholder={confirm ? resetPassword.confirmPlaceholder : resetPassword.placeholder}
          className="h-full min-w-0 flex-1 rounded-[10px] bg-transparent pr-2 text-base text-heading outline-none placeholder:text-sm placeholder:text-secondary-text"
        />
        <button
          type="button"
          aria-label={showPassword ? hide : show}
          onClick={() => setShowPassword((visible) => !visible)}
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full text-secondary-text hover:text-emerald focus-visible:outline-emerald"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="size-5">
            <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {showPassword && <path d="M3 3l18 18" />}
          </svg>
        </button>
      </div>
    </div>
  );
}
