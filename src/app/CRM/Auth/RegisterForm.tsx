/*
From Uiverse.io by JohnnyCSilva - https://uiverse.io/JohnnyCSilva/bad-cheetah-74
MIT License, Copyright (c) JohnnyCSilva (João Silva)
*/
"use client";

import Link from "next/link";
import { useState } from "react";
import { CRM_ROUTES } from "@/constants/routes";
import { authOptions } from "@/content/CRM/Auth/login";
import { register } from "@/content/CRM/Auth/register";
import { ProviderButtons } from "./LoginForm";

export default function RegisterForm({ active }: { active: boolean }) {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  return (
    <form
      inert={!active}
      method="post"
      className="relative col-start-1 row-start-2 min-w-0 md:row-start-1 md:justify-self-end mx-4 py-10 min-[375px]:mx-7 sm:mx-10 md:mx-[5.5%] md:w-[38%]"
      onSubmit={(event) => {
        event.preventDefault();
        event.currentTarget.reset();
        setShowPassword(false);
        setMessage("");
        window.history.pushState(null, "", CRM_ROUTES.root);
      }}
      onInput={() => setMessage("")}
    >
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald md:text-right md:text-[max(11px,1.3cqw)]">
        {register.eyebrow}
      </p>
      <h1 className="mt-1 font-serif text-4xl font-bold leading-tight tracking-tight text-dark-forest md:text-right md:text-[4cqw]">
        {register.title}
      </h1>

      <div className="mt-5 space-y-3">
        <div>
          <label htmlFor="register-username" className="block text-sm font-semibold text-heading">
            {register.username}
          </label>
          <div className="mt-1.5 flex h-[50px] items-center gap-2.5 rounded-[10px] border-[1.5px] border-border bg-white pl-2.5 text-heading transition-colors duration-200 focus-within:border-emerald">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="size-5 shrink-0">
              <circle cx="12" cy="7" r="4" />
              <path d="M4 21a8 8 0 0 1 16 0" />
            </svg>
            <input
              id="register-username"
              name="username"
              autoComplete="username"
              required
              pattern=".*\S.*"
              placeholder={register.usernamePlaceholder}
              className="h-full min-w-0 flex-1 rounded-[10px] bg-transparent pr-2 text-base text-heading outline-none placeholder:text-sm placeholder:text-secondary-text"
            />
          </div>
        </div>

        <div>
          <label htmlFor="email" className="block text-sm font-semibold text-heading">
            {register.email}
          </label>
          <div className="mt-1.5 flex h-[50px] items-center gap-2.5 rounded-[10px] border-[1.5px] border-border bg-white pl-2.5 text-heading transition-colors duration-200 focus-within:border-emerald">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="size-5 shrink-0">
              <rect x="2" y="4" width="20" height="16" rx="3" />
              <path d="m3 6 9 7 9-7" />
            </svg>
            <input
              id="email"
              name="email"
              autoComplete="email"
              required
              type="email"
              placeholder={register.emailPlaceholder}
              className="h-full min-w-0 flex-1 rounded-[10px] bg-transparent pr-2 text-base text-heading outline-none placeholder:text-sm placeholder:text-secondary-text"
            />
          </div>
        </div>

        <div>
          <label htmlFor="register-password" className="block text-sm font-semibold text-heading">
            {register.password}
          </label>
          <div className="mt-1.5 flex h-[50px] items-center gap-2.5 rounded-[10px] border-[1.5px] border-border bg-white pl-2.5 text-heading transition-colors duration-200 focus-within:border-emerald">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-5 shrink-0">
              <rect x="4" y="10" width="16" height="12" rx="2" />
              <path d="M7 10V7a5 5 0 0 1 10 0v3" />
            </svg>
            <input
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              minLength={8}
              required
              placeholder={register.passwordPlaceholder}
              className="h-full min-w-0 flex-1 rounded-[10px] bg-transparent pr-2 text-base text-heading outline-none placeholder:text-sm placeholder:text-secondary-text"
            />
            <button
              type="button"
              aria-label={showPassword ? register.hidePassword : register.showPassword}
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
      </div>

      <button type="submit" className="mt-5 min-h-12 w-full cursor-pointer rounded-xl bg-button-gradient font-semibold text-white shadow-lg shadow-dark-forest/20 transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald md:h-[5.4cqw] md:text-[max(16px,1.78cqw)]">
        {register.submit}
      </button>
      <ProviderButtons onSelect={() => setMessage(authOptions.demoMessage)} />
      <p className="mt-4 text-center text-sm text-secondary-text md:text-[max(13px,1.55cqw)]">
        {register.loginPrompt}{" "}
        <Link
          href={CRM_ROUTES.root}
          prefetch={false}
          onNavigate={(event) => {
            event.preventDefault();
            window.history.pushState(null, "", CRM_ROUTES.root);
          }}
          className="ml-1 font-bold text-emerald hover:underline"
        >
          {register.login}
        </Link>
      </p>
      <p role="status" className="absolute inset-x-0 mt-2 text-center text-xs text-deep-emerald">
        {message}
      </p>
    </form>
  );
}
