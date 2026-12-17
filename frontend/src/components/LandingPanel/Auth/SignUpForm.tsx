"use client";

import { EyeButton } from "@/components/common/EyeButton";
import { LANDING_ROUTES } from "@/constants/LandingPanel";
import Link from "next/link";
import { useState } from "react";

interface SignUpValues {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

type SignUpErrors = Partial<Record<keyof SignUpValues, string>>;

const INITIAL_VALUES: SignUpValues = {
  fullName: "",
  email: "",
  phone: "",
  password: "",
  confirmPassword: "",
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s()-]{7,15}$/;

export default function SignUpForm() {
  const [values, setValues] = useState<SignUpValues>(INITIAL_VALUES);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<SignUpErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const validate = (data: SignUpValues): SignUpErrors => {
    const nextErrors: SignUpErrors = {};

    if (!data.fullName.trim()) {
      nextErrors.fullName = "Full name is required.";
    } else if (data.fullName.trim().length < 2) {
      nextErrors.fullName = "Please enter at least 2 characters.";
    }

    if (!data.email.trim()) {
      nextErrors.email = "Email address is required.";
    } else if (!EMAIL_REGEX.test(data.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (!data.phone.trim()) {
      nextErrors.phone = "Phone number is required.";
    } else if (!PHONE_REGEX.test(data.phone.trim())) {
      nextErrors.phone = "Please enter a valid phone number (7–15 digits).";
    }

    if (!data.password) {
      nextErrors.password = "Password is required.";
    } else if (data.password.length < 8) {
      nextErrors.password = "Password must be at least 8 characters.";
    }

    if (!data.confirmPassword) {
      nextErrors.confirmPassword = "Please confirm your password.";
    } else if (data.confirmPassword !== data.password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    return nextErrors;
  };

  const handleChange = (field: keyof SignUpValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitted) {
      setSubmitted(false);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length === 0) {
      setSubmitted(true);
    }
  };

  return (
    <section className="mx-auto flex max-w-md flex-col justify-center px-5 pb-24 pt-14">
      <div className="liquid-glass rounded-[26px] p-6 sm:p-8">
        <div className="mb-6 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-[#0f1a14]">Create an account</h1>
          <p className="mt-2 text-sm text-[#4b6355]">
            Join TeamUp to find players and book local turfs.
          </p>
        </div>

        <div className="mb-6 rounded-[12px] border border-[#e3e8e4] bg-[#f6f8f5] p-3 text-xs leading-relaxed text-[#4b6355]">
          Demo mode: form validation runs locally without storing account details.
        </div>

        {submitted && (
          <div
            role="status"
            className="mb-6 rounded-[14px] border border-[#86efac] bg-[#e8f8ee] p-3.5 text-sm font-medium text-[#15803d]"
          >
            Registration form validated! (Demo mode — no account was created.)
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="signup-fullName" className="mb-1.5 block text-sm font-semibold text-[#0f1a14]">
              Full Name
            </label>
            <input
              id="signup-fullName"
              type="text"
              autoComplete="name"
              value={values.fullName}
              onChange={(e) => handleChange("fullName", e.target.value)}
              placeholder="Enter your full name"
              className="w-full rounded-[14px] border border-[#e3e8e4] bg-[#f6f8f5] px-4 py-3 text-sm text-[#0f1a14] placeholder:text-[#6b8576] focus:border-[#16a34a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20"
            />
            {errors.fullName && <p className="mt-1.5 text-xs text-rose-600">{errors.fullName}</p>}
          </div>

          <div>
            <label htmlFor="signup-email" className="mb-1.5 block text-sm font-semibold text-[#0f1a14]">
              Email Address
            </label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={(e) => handleChange("email", e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-[14px] border border-[#e3e8e4] bg-[#f6f8f5] px-4 py-3 text-sm text-[#0f1a14] placeholder:text-[#6b8576] focus:border-[#16a34a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20"
            />
            {errors.email && <p className="mt-1.5 text-xs text-rose-600">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="signup-phone" className="mb-1.5 block text-sm font-semibold text-[#0f1a14]">
              Phone Number
            </label>
            <input
              id="signup-phone"
              type="tel"
              autoComplete="tel"
              value={values.phone}
              onChange={(e) => handleChange("phone", e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full rounded-[14px] border border-[#e3e8e4] bg-[#f6f8f5] px-4 py-3 text-sm text-[#0f1a14] placeholder:text-[#6b8576] focus:border-[#16a34a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20"
            />
            {errors.phone && <p className="mt-1.5 text-xs text-rose-600">{errors.phone}</p>}
          </div>

          <div>
            <label htmlFor="signup-password" className="mb-1.5 block text-sm font-semibold text-[#0f1a14]">
              Password
            </label>
            <div className="relative">
              <input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={values.password}
                onChange={(e) => handleChange("password", e.target.value)}
                placeholder="At least 8 characters"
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

          <div>
            <label htmlFor="signup-confirmPassword" className="mb-1.5 block text-sm font-semibold text-[#0f1a14]">
              Confirm Password
            </label>
            <div className="relative">
              <input
                id="signup-confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                value={values.confirmPassword}
                onChange={(e) => handleChange("confirmPassword", e.target.value)}
                placeholder="Re-enter your password"
                className="w-full rounded-[14px] border border-[#e3e8e4] bg-[#f6f8f5] py-3 pl-4 pr-16 text-sm text-[#0f1a14] placeholder:text-[#6b8576] focus:border-[#16a34a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                className="absolute inset-y-0 right-0 px-3.5 text-xs font-semibold text-[#6b8576] hover:text-[#16a34a]"
              >
                {showConfirmPassword ? "Hide" : "Show"}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="mt-1.5 text-xs text-rose-600">{errors.confirmPassword}</p>
            )}
          </div>

          <EyeButton
            label="Sign Up"
            type="submit"
            variant="primary"
            className="mt-2 w-full py-3"
          />
        </form>

        <p className="mt-6 text-center text-sm text-[#4b6355]">
          Already have an account?{" "}
          <Link href={LANDING_ROUTES.LOGIN} className="font-semibold text-[#16a34a] hover:text-[#15803d]">
            Login
          </Link>
        </p>
      </div>
    </section>
  );
}
