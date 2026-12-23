"use client";

import { EyeButton } from "@/components/Button/EyeButton";
import { ROUTES } from "@/constants/routes";
import Link from "next/link";
import { useState } from "react";
import { EMAIL_REGEX, PHONE_REGEX } from "@/lib/utils";
import { signup } from "@/content/LandingPanel/Auth/signup";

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

export default function SignUpForm() {
  const [values, setValues] = useState<SignUpValues>(INITIAL_VALUES);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<SignUpErrors>({});
  const [submitted, setSubmitted] = useState(false);

  const validate = (data: SignUpValues): SignUpErrors => {
    const nextErrors: SignUpErrors = {};

    if (!data.fullName.trim()) {
      nextErrors.fullName = signup.nameRequired;
    } else if (data.fullName.trim().length < 2) {
      nextErrors.fullName = signup.nameTooShort;
    }

    if (!data.email.trim()) {
      nextErrors.email = signup.emailRequired;
    } else if (!EMAIL_REGEX.test(data.email.trim())) {
      nextErrors.email = signup.emailInvalid;
    }

    if (!data.phone.trim()) {
      nextErrors.phone = signup.phoneRequired;
    } else if (!PHONE_REGEX.test(data.phone.trim())) {
      nextErrors.phone = signup.phoneInvalid;
    }

    if (!data.password) {
      nextErrors.password = signup.passwordRequired;
    } else if (data.password.length < 8) {
      nextErrors.password = signup.passwordTooShort;
    }

    if (!data.confirmPassword) {
      nextErrors.confirmPassword = signup.confirmRequired;
    } else if (data.confirmPassword !== data.password) {
      nextErrors.confirmPassword = signup.mismatch;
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
          <h1 className="text-3xl font-bold tracking-tight text-[#0f1a14]">{signup.title}</h1>
          <p className="mt-2 text-sm text-[#4b6355]">
            {signup.description}
          </p>
        </div>

        <div className="mb-6 rounded-[12px] border border-[#e3e8e4] bg-[#f6f8f5] p-3 text-xs leading-relaxed text-[#4b6355]">
          {signup.demo}
        </div>

        {submitted && (
          <div
            role="status"
            className="mb-6 rounded-[14px] border border-[#86efac] bg-[#e8f8ee] p-3.5 text-sm font-medium text-[#15803d]"
          >
            {signup.success}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="signup-fullName" className="mb-1.5 block text-sm font-semibold text-[#0f1a14]">
              {signup.name}
            </label>
            <input
              id="signup-fullName"
              type="text"
              autoComplete="name"
              value={values.fullName}
              onChange={(e) => handleChange("fullName", e.target.value)}
              placeholder={signup.namePlaceholder}
              className="w-full rounded-[14px] border border-[#e3e8e4] bg-[#f6f8f5] px-4 py-3 text-sm text-[#0f1a14] placeholder:text-[#6b8576] focus:border-[#16a34a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20"
            />
            {errors.fullName && <p className="mt-1.5 text-xs text-rose-600">{errors.fullName}</p>}
          </div>

          <div>
            <label htmlFor="signup-email" className="mb-1.5 block text-sm font-semibold text-[#0f1a14]">
              {signup.email}
            </label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              value={values.email}
              onChange={(e) => handleChange("email", e.target.value)}
              placeholder={signup.emailPlaceholder}
              className="w-full rounded-[14px] border border-[#e3e8e4] bg-[#f6f8f5] px-4 py-3 text-sm text-[#0f1a14] placeholder:text-[#6b8576] focus:border-[#16a34a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20"
            />
            {errors.email && <p className="mt-1.5 text-xs text-rose-600">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="signup-phone" className="mb-1.5 block text-sm font-semibold text-[#0f1a14]">
              {signup.phone}
            </label>
            <input
              id="signup-phone"
              type="tel"
              autoComplete="tel"
              value={values.phone}
              onChange={(e) => handleChange("phone", e.target.value)}
              placeholder={signup.phonePlaceholder}
              className="w-full rounded-[14px] border border-[#e3e8e4] bg-[#f6f8f5] px-4 py-3 text-sm text-[#0f1a14] placeholder:text-[#6b8576] focus:border-[#16a34a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20"
            />
            {errors.phone && <p className="mt-1.5 text-xs text-rose-600">{errors.phone}</p>}
          </div>

          <div>
            <label htmlFor="signup-password" className="mb-1.5 block text-sm font-semibold text-[#0f1a14]">
              {signup.password}
            </label>
            <div className="relative">
              <input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                value={values.password}
                onChange={(e) => handleChange("password", e.target.value)}
                placeholder={signup.passwordPlaceholder}
                className="w-full rounded-[14px] border border-[#e3e8e4] bg-[#f6f8f5] py-3 pl-4 pr-16 text-sm text-[#0f1a14] placeholder:text-[#6b8576] focus:border-[#16a34a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? signup.hidePassword : signup.showPassword}
                className="absolute inset-y-0 right-0 px-3.5 text-xs font-semibold text-[#6b8576] hover:text-[#16a34a]"
              >
                {showPassword ? signup.hide : signup.show}
              </button>
            </div>
            {errors.password && <p className="mt-1.5 text-xs text-rose-600">{errors.password}</p>}
          </div>

          <div>
            <label htmlFor="signup-confirmPassword" className="mb-1.5 block text-sm font-semibold text-[#0f1a14]">
              {signup.confirm}
            </label>
            <div className="relative">
              <input
                id="signup-confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                value={values.confirmPassword}
                onChange={(e) => handleChange("confirmPassword", e.target.value)}
                placeholder={signup.confirmPlaceholder}
                className="w-full rounded-[14px] border border-[#e3e8e4] bg-[#f6f8f5] py-3 pl-4 pr-16 text-sm text-[#0f1a14] placeholder:text-[#6b8576] focus:border-[#16a34a] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={showConfirmPassword ? signup.hideConfirm : signup.showConfirm}
                className="absolute inset-y-0 right-0 px-3.5 text-xs font-semibold text-[#6b8576] hover:text-[#16a34a]"
              >
                {showConfirmPassword ? signup.hide : signup.show}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="mt-1.5 text-xs text-rose-600">{errors.confirmPassword}</p>
            )}
          </div>

          <EyeButton
            label={signup.submit}
            type="submit"
            variant="primary"
            className="mt-2 w-full py-3"
          />
        </form>

        <p className="mt-6 text-center text-sm text-[#4b6355]">
          {signup.loginPrompt}{" "}
          <Link href={ROUTES.login} className="font-semibold text-[#16a34a] hover:text-[#15803d]">
            {signup.login}
          </Link>
        </p>
      </div>
    </section>
  );
}
