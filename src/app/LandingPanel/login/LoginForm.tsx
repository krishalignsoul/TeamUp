"use client";

import { EyeButton } from "@/components/Button/EyeButton";
import { ROUTES } from "@/constants/routes";
import Link from "next/link";
import { useState } from "react";
import { EMAIL_REGEX } from "@/lib/utils";
import { login } from "@/content/LandingPanel/Auth/login";

interface LoginErrors {
  email?: string;
  password?: string;
}

export default function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const validate = (): LoginErrors => {
    const nextErrors: LoginErrors = {};
    if (!email.trim()) {
      nextErrors.email = login.emailRequired;
    } else if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = login.emailInvalid;
    }

    if (!password) {
      nextErrors.password = login.passwordRequired;
    } else if (password.length < 6) {
      nextErrors.password = login.passwordTooShort;
    }

    return nextErrors;
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      setSubmitted(true);
    }
  };

  return (
    <section className="mx-auto flex max-w-md flex-col justify-center px-5 pb-24 pt-14">
      <div className="liquid-glass rounded-[26px] p-6 sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-[#0f1a14]">{login.eyebrow}</h1>
          <p className="mt-2 text-sm text-[#4b6355]">
            {login.title}
          </p>
        </div>

        <div className="mb-6 rounded-[12px] border border-[#e3e8e4] bg-[#f6f8f5] p-3 text-xs leading-relaxed text-[#4b6355]">
          {login.demo}
        </div>

        {submitted && (
          <div
            role="status"
            className="mb-6 rounded-[14px] border border-[#86efac] bg-[#e8f8ee] p-3.5 text-sm font-medium text-[#15803d]"
          >
            {login.success}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label htmlFor="login-email" className="mb-1.5 block text-sm font-semibold text-[#0f1a14]">
              {login.email}
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                if (submitted) setSubmitted(false);
              }}
              placeholder={login.emailPlaceholder}
              className="w-full rounded-[14px] border border-[#e3e8e4] bg-[#f6f8f5] px-4 py-3 text-sm text-[#0f1a14] placeholder:text-[#6b8576] focus:border-[#16a34a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20"
            />
            {errors.email && <p className="mt-1.5 text-xs text-rose-600">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="login-password" className="mb-1.5 block text-sm font-semibold text-[#0f1a14]">
              {login.password}
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
                  if (submitted) setSubmitted(false);
                }}
                placeholder={login.passwordPlaceholder}
                className="w-full rounded-[14px] border border-[#e3e8e4] bg-[#f6f8f5] py-3 pl-4 pr-16 text-sm text-[#0f1a14] placeholder:text-[#6b8576] focus:border-[#16a34a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? login.hidePassword : login.showPassword}
                className="absolute inset-y-0 right-0 px-3.5 text-xs font-semibold text-[#6b8576] hover:text-[#16a34a]"
              >
                {showPassword ? login.hide : login.show}
              </button>
            </div>
            {errors.password && <p className="mt-1.5 text-xs text-rose-600">{errors.password}</p>}
          </div>

          <div className="flex items-center justify-between">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#4b6355]">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-[#d5ddd7] text-[#16a34a] focus:ring-[#16a34a]"
              />
              {login.remember}
            </label>
          </div>

          <EyeButton
            label={login.submit}
            type="submit"
            variant="primary"
            className="w-full py-3"
          />
        </form>

        <p className="mt-6 text-center text-sm text-[#4b6355]">
          {login.signupPrompt}{" "}
          <Link href={ROUTES.signup} className="font-semibold text-[#16a34a] hover:text-[#15803d]">
            {login.signup}
          </Link>
        </p>
      </div>
    </section>
  );
}
