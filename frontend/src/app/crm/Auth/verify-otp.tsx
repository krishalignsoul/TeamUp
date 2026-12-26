/*
From Uiverse.io by JohnnyCSilva - https://uiverse.io/JohnnyCSilva/bad-cheetah-74
MIT License, Copyright (c) JohnnyCSilva (João Silva)
*/
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CRM_ROUTES } from "@/constants/routes";
import { otp } from "@/content/crm/Auth/verifyOtp";

export default function OtpForm({ active }: { active: boolean }) {
  const router = useRouter();
  const [digits, setDigits] = useState<string[]>(Array(otp.length).fill(""));
  const [message, setMessage] = useState("");
  const [verified, setVerified] = useState(false);
  const [cooldown, setCooldown] = useState(30);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!active || verified || cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [active, verified, cooldown]);

  const updateDigit = (index: number, raw: string) => {
    const clean = raw.replace(/\D/g, "");
    if (!clean) {
      const next = [...digits];
      next[index] = "";
      setDigits(next);
      setMessage("");
      return;
    }

    if (clean.length > 1) {
      const pasted = clean.slice(0, otp.length).split("");
      const next = Array.from({ length: otp.length }, (_, i) => pasted[i] ?? "");
      setDigits(next);
      setMessage("");
      const targetIndex = Math.min(pasted.length, otp.length - 1);
      inputs.current[targetIndex]?.focus();
      return;
    }

    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    setMessage("");
    if (index < otp.length - 1) inputs.current[index + 1]?.focus();
  };

  const handleKeyDown = (index: number, event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Backspace" && !digits[index] && index > 0) {
      const next = [...digits];
      next[index - 1] = "";
      setDigits(next);
      inputs.current[index - 1]?.focus();
    } else if (event.key === "ArrowLeft" && index > 0) {
      inputs.current[index - 1]?.focus();
    } else if (event.key === "ArrowRight" && index < otp.length - 1) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (event: React.ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, otp.length);
    if (!pasted) return;
    const next = Array.from({ length: otp.length }, (_, i) => pasted[i] ?? "");
    setDigits(next);
    setMessage("");
    const targetIndex = Math.min(pasted.length, otp.length - 1);
    inputs.current[targetIndex]?.focus();
  };

  const handleResend = () => {
    if (cooldown > 0) return;
    setDigits(Array(otp.length).fill(""));
    setCooldown(30);
    setMessage(otp.resent);
    inputs.current[0]?.focus();
  };

  return (
    <form
      inert={!active}
      aria-hidden={!active}
      method="post"
      className="relative col-start-1 row-start-2 min-w-0 mx-4 py-10 min-[375px]:mx-7 sm:mx-10 md:row-start-1 md:mx-[5.5%] md:w-[38%] md:justify-self-end"
      onSubmit={(event) => {
        event.preventDefault();
        const code = digits.join("");
        if (code.length < otp.length) {
          setMessage(otp.incomplete);
          return;
        }
        if (code !== otp.demoCode) {
          setMessage(otp.invalid);
          return;
        }
        setMessage("");
        setVerified(true);
        router.push(CRM_ROUTES.dashboard);
      }}
    >
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-emerald md:text-right md:text-[max(11px,1.3cqw)]">
        {otp.eyebrow}
      </p>
      <h1 className="mt-1 font-serif text-4xl font-bold leading-tight tracking-tight text-dark-forest md:text-right md:text-[4cqw]">
        {otp.title}
      </h1>
      <p role="status" className="mt-3 text-sm leading-relaxed text-secondary-text md:text-right">
        {verified ? otp.success : otp.note}
      </p>

      {!verified && (
        <>
          <div className="mt-5">
            <div className="grid grid-cols-6 gap-2">
              {digits.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    inputs.current[index] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={1}
                  autoComplete={index === 0 ? "one-time-code" : "off"}
                  aria-label={`${otp.digitLabel} ${index + 1}`}
                  value={digit}
                  onChange={(event) => updateDigit(index, event.target.value)}
                  onKeyDown={(event) => handleKeyDown(index, event)}
                  onPaste={handlePaste}
                  className="h-[50px] min-w-0 rounded-[10px] border-[1.5px] border-border bg-white text-center text-lg font-bold text-heading outline-none transition-colors duration-200 focus:border-emerald"
                />
              ))}
            </div>
          </div>

          <button type="submit" className="mt-5 min-h-12 w-full cursor-pointer rounded-xl bg-button-gradient font-semibold text-white shadow-lg shadow-dark-forest/20 transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-emerald md:h-[5.4cqw] md:text-[max(16px,1.78cqw)]">
            {otp.submit}
          </button>

          <p className="mt-4 text-center text-sm text-secondary-text md:text-[max(13px,1.55cqw)]">
            {cooldown > 0 ? (
              <span>
                {otp.resendIn} {cooldown}s
              </span>
            ) : (
              <button
                type="button"
                onClick={handleResend}
                className="cursor-pointer font-bold text-emerald hover:underline"
              >
                {otp.resend}
              </button>
            )}
          </p>
        </>
      )}

      <p className="mt-3 text-center text-sm">
        <Link
          href={CRM_ROUTES.login}
          prefetch={false}
          onNavigate={(event) => {
            event.preventDefault();
            setDigits(Array(otp.length).fill(""));
            setMessage("");
            setVerified(false);
            setCooldown(30);
            window.history.pushState(null, "", CRM_ROUTES.login);
          }}
          className="font-bold text-emerald hover:underline"
        >
          {otp.back}
        </Link>
      </p>

      <p role="status" className="absolute inset-x-0 mt-2 text-center text-xs text-deep-emerald">
        {message}
      </p>
    </form>
  );
}
