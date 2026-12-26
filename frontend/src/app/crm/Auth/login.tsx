/*
From Uiverse.io by JohnnyCSilva - https://uiverse.io/JohnnyCSilva/bad-cheetah-74
MIT License, Copyright (c) JohnnyCSilva (João Silva)
*/
"use client";

import Link from "next/link";
import { useState } from "react";
import { CRM_ROUTES } from "@/constants/routes";
import { authOptions, login } from "@/content/crm/Auth/login";

export default function LoginForm({ active }: { active: boolean }) {
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  return (
    <form
      inert={!active}
      method="post"
      className="relative col-start-1 row-start-2 min-w-0 md:row-start-1 md:justify-self-start mx-4 py-10 min-[375px]:mx-7 sm:mx-10 md:mx-[5.5%] md:w-[38%]"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const usernameInput = form.elements.namedItem("username") as HTMLInputElement;
        const passwordInput = form.elements.namedItem("password") as HTMLInputElement;
        const isValid =
          usernameInput.value.trim() === login.demoCredentials.username &&
          passwordInput.value === login.demoCredentials.password;

        if (!isValid) {
          setMessage(login.invalidCredentials);
          return;
        }

        setMessage("");
        window.history.pushState(null, "", CRM_ROUTES.verifyOtp);
      }}
      onInput={() => setMessage("")}
    >
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald md:text-[max(11px,1.3cqw)]">
        {login.eyebrow}
      </p>
      <h1 className="mt-1 font-serif text-4xl font-bold leading-tight tracking-tight text-dark-forest md:text-[4cqw]">
        {login.title}
      </h1>

      <div className="mt-5 space-y-3">
        <div>
          <label htmlFor="username" className="block text-sm font-semibold text-heading">
            {login.username}
          </label>
          <div className="mt-1.5 flex h-[50px] items-center gap-2.5 rounded-[10px] border-[1.5px] border-border bg-white pl-2.5 text-heading transition-colors duration-200 focus-within:border-emerald">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" className="size-5 shrink-0">
              <circle cx="12" cy="7" r="4" />
              <path d="M4 21a8 8 0 0 1 16 0" />
            </svg>
            <input
              id="username"
              name="username"
              autoComplete="username"
              required
              pattern=".*\S.*"
              placeholder={login.usernamePlaceholder}
              className="h-full min-w-0 flex-1 rounded-[10px] bg-transparent pr-2 text-base text-heading outline-none placeholder:text-sm placeholder:text-secondary-text"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="password" className="text-sm font-semibold text-heading">
              {login.password}
            </label>
            <Link
              href={CRM_ROUTES.forgotPassword}
              prefetch={false}
              onNavigate={(event) => {
                event.preventDefault();
                window.history.pushState(null, "", CRM_ROUTES.forgotPassword);
              }}
              className="text-sm font-semibold text-emerald hover:underline"
            >
              {login.forgotPassword}
            </Link>
          </div>
          <div className="mt-1.5 flex h-[50px] items-center gap-2.5 rounded-[10px] border-[1.5px] border-border bg-white pl-2.5 text-heading transition-colors duration-200 focus-within:border-emerald">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="size-5 shrink-0">
              <rect x="4" y="10" width="16" height="12" rx="2" />
              <path d="M7 10V7a5 5 0 0 1 10 0v3" />
            </svg>
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              required
              placeholder={login.passwordPlaceholder}
              className="h-full min-w-0 flex-1 rounded-[10px] bg-transparent pr-2 text-base text-heading outline-none placeholder:text-sm placeholder:text-secondary-text"
            />
            <button
              type="button"
              aria-label={showPassword ? login.hidePassword : login.showPassword}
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
        {login.title}
      </button>
      <ProviderButtons onSelect={() => setMessage(authOptions.demoMessage)} />
      <p className="mt-4 text-center text-sm text-secondary-text md:text-[max(13px,1.55cqw)]">
        {login.signupPrompt}{" "}
        <Link
          href={CRM_ROUTES.register}
          prefetch={false}
          onNavigate={(event) => {
            event.preventDefault();
            window.history.pushState(null, "", CRM_ROUTES.register);
          }}
          className="ml-1 font-bold text-emerald hover:underline"
        >
          {login.signup}
        </Link>
      </p>
      <p role="status" className="absolute inset-x-0 mt-2 text-center text-xs text-deep-emerald">
        {message}
      </p>
    </form>
  );
}

export function ProviderButtons({ onSelect }: { onSelect: () => void }) {
  return (
    <fieldset className="mt-4 min-w-0 [--step:6]">
      <legend className="mx-auto text-sm text-secondary-text">{authOptions.divider}</legend>
      <div className="mt-2.5 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onSelect}
          className="flex h-[50px] cursor-pointer items-center justify-center gap-2.5 rounded-[10px] border border-border bg-white text-sm font-medium text-heading transition-colors duration-200 hover:border-emerald focus-visible:outline-emerald"
        >
          <svg aria-hidden="true" viewBox="0 0 512 512" className="size-5 shrink-0 fill-current">
            <path fill="#FBBB00" d="M113.47,309.408L95.648,375.94l-65.139,1.378C11.042,341.211,0,299.9,0,256 c0-42.451,10.324-82.483,28.624-117.732h0.014l57.992,10.632l25.404,57.644c-5.317,15.501-8.215,32.141-8.215,49.456 C103.821,274.792,107.225,292.797,113.47,309.408z" />
            <path fill="#518EF8" d="M507.527,208.176C510.467,223.662,512,239.655,512,256c0,18.328-1.927,36.206-5.598,53.451 c-12.462,58.683-45.025,109.925-90.134,146.187l-0.014-0.014l-73.044-3.727l-10.338-64.535 c29.932-17.554,53.324-45.025,65.646-77.911h-136.89V208.176h138.887L507.527,208.176L507.527,208.176z" />
            <path fill="#28B446" d="M416.253,455.624l0.014,0.014C372.396,490.901,316.666,512,256,512 c-97.491,0-182.252-54.491-225.491-134.681l82.961-67.91c21.619,57.698,77.278,98.771,142.53,98.771 c28.047,0,54.323-7.582,76.87-20.818L416.253,455.624z" />
            <path fill="#F14336" d="M419.404,58.936l-82.933,67.896c-23.335-14.586-50.919-23.012-80.471-23.012 c-66.729,0-123.429,42.957-143.965,102.724l-83.397-68.276h-0.014C71.23,56.123,157.06,0,256,0 C318.115,0,375.068,22.126,419.404,58.936z" />
          </svg>
          {authOptions.google}
        </button>
        <button
          type="button"
          onClick={onSelect}
          className="flex h-[50px] cursor-pointer items-center justify-center gap-2.5 rounded-[10px] border border-border bg-white text-sm font-medium text-heading transition-colors duration-200 hover:border-emerald focus-visible:outline-emerald"
        >
          <svg aria-hidden="true" viewBox="0 0 22.773 22.773" className="size-5 shrink-0 fill-current">
            <path d="M15.769,0c0.053,0,0.106,0,0.162,0c0.13,1.606-0.483,2.806-1.228,3.675c-0.731,0.863-1.732,1.7-3.351,1.573 c-0.108-1.583,0.506-2.694,1.25-3.561C13.292,0.879,14.557,0.16,15.769,0z" />
            <path d="M20.67,16.716c0,0.016,0,0.03,0,0.045c-0.455,1.378-1.104,2.559-1.896,3.655c-0.723,0.995-1.609,2.334-3.191,2.334 c-1.367,0-2.275-0.879-3.676-0.903c-1.482-0.024-2.297,0.735-3.652,0.926c-0.155,0-0.31,0-0.462,0 c-0.995-0.144-1.798-0.932-2.383-1.642c-1.725-2.098-3.058-4.808-3.306-8.276c0-0.34,0-0.679,0-1.019 c0.105-2.482,1.311-4.5,2.914-5.478c0.846-0.52,2.009-0.963,3.304-0.765c0.555,0.086,1.122,0.276,1.619,0.464 c0.471,0.181,1.06,0.502,1.618,0.485c0.378-0.011,0.754-0.208,1.135-0.347c1.116-0.403,2.21-0.865,3.652-0.648 c1.733,0.262,2.963,1.032,3.723,2.22c-1.466,0.933-2.625,2.339-2.427,4.74C17.818,14.688,19.086,15.964,20.67,16.716z" />
          </svg>
          {authOptions.apple}
        </button>
      </div>
    </fieldset>
  );
}
