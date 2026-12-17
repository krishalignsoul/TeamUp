"use client";

import { EyeButton } from "@/components/common/EyeButton";
import { LANDING_ROUTES } from "@/constants/LandingPanel";
import Link from "next/link";
import { useState } from "react";

interface LoginErrors {
  email?: string;
  password?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
      nextErrors.email = "Email address is required.";
    } else if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!password) {
      nextErrors.password = "Password is required.";
    } else if (password.length < 6) {
      nextErrors.password = "Password must be at least 6 characters.";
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
          <h1 className="text-3xl font-bold tracking-tight text-[#0f1a14]">Log in</h1>
          <p className="mt-2 text-sm text-[#4b6355]">
            Welcome back to TeamUp.
          </p>
        </div>

        <div className="mb-6 rounded-[12px] border border-[#e3e8e4] bg-[#f6f8f5] p-3 text-xs leading-relaxed text-[#4b6355]">
          Demo mode: form validation runs locally without creating a session.
        </div>

        {submitted && (
          <div
            role="status"
            className="mb-6 rounded-[14px] border border-[#86efac] bg-[#e8f8ee] p-3.5 text-sm font-medium text-[#15803d]"
          >
            Form validation passed! (Demo mode — no session created.)
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-5">
          <div>
            <label htmlFor="login-email" className="mb-1.5 block text-sm font-semibold text-[#0f1a14]">
              Email Address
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
              placeholder="you@example.com"
              className="w-full rounded-[14px] border border-[#e3e8e4] bg-[#f6f8f5] px-4 py-3 text-sm text-[#0f1a14] placeholder:text-[#6b8576] focus:border-[#16a34a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20"
            />
            {errors.email && <p className="mt-1.5 text-xs text-rose-600">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="login-password" className="mb-1.5 block text-sm font-semibold text-[#0f1a14]">
              Password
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
                placeholder="Enter your password"
                className="w-full rounded-[14px] border border-[#e3e8e4] bg-[#f6f8f5] py-3 pl-4 pr-16 text-sm text-[#0f1a14] placeholder:text-[#6b8576] focus:border-[#16a34a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 px-3.5 text-xs font-semibold text-[#6b8576] hover:text-[#16a34a]"
              >
                {showPassword ? "Hide" : "Show"}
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
              Remember Me
            </label>
          </div>

          <EyeButton
            label="Login"
            type="submit"
            variant="primary"
            className="w-full py-3"
          />
        </form>

        <p className="mt-6 text-center text-sm text-[#4b6355]">
          Don&apos;t have an account?{" "}
          <Link href={LANDING_ROUTES.SIGNUP} className="font-semibold text-[#16a34a] hover:text-[#15803d]">
            Sign Up
          </Link>
        </p>
      </div>
    </section>
  );
}
