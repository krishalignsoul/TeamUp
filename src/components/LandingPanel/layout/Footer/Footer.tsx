import Image from "next/image";
import Link from "next/link";
import HalftoneWordmark from "@/components/LandingPanel/layout/Footer/HalftoneWordmark";
import { ASSETS, LANDING_ROUTES } from "@/constants";
import { SOCIAL_LINKS } from "@/constants/data/LandingPanel/socialLinks";

const PLATFORM_LINKS = [
  { label: "Home", href: LANDING_ROUTES.HOME },
  { label: "FAQ", href: LANDING_ROUTES.FAQ },
  { label: "Blog", href: LANDING_ROUTES.BLOG },
];

const COMPANY_LINKS = [
  { label: "About Us", href: LANDING_ROUTES.ABOUT },
  { label: "Contact Us", href: LANDING_ROUTES.CONTACT },
  { label: "Login", href: LANDING_ROUTES.LOGIN },
  { label: "Sign Up", href: LANDING_ROUTES.SIGNUP },
];

function SocialIcon({ id }: { id: "instagram" | "twitter" }) {
  if (id === "instagram") {
    return (
      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.8} stroke="currentColor" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  return (
    <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function Footer() {
  const currentYear = 2026;

  return (
    <footer className="relative overflow-hidden bg-[#0b1f14] text-[#a7c4b1]">
      {/* ReactBits-style Halftone Dot-Matrix Background (takes zero layout space) */}
      <HalftoneWordmark text="TEAMUP" />

      <div className="relative z-10 mx-auto max-w-6xl px-5 pb-10 pt-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* TeamUp Brand */}
          <div className="space-y-4 md:col-span-5">
            <Link
              href={LANDING_ROUTES.HOME}
              className="inline-flex items-center gap-2.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a3e635]"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-white p-1 shadow-sm">
                <Image
                  src={ASSETS.BRAND.MARK}
                  alt="TeamUp logo"
                  width={32}
                  height={32}
                  className="h-8 w-8 object-contain"
                />
              </span>
              <span className="text-xl font-bold tracking-tight text-white">TeamUp</span>
            </Link>
            <h2 className="text-2xl font-bold leading-snug text-white">
              Where Players Meet,
              <br />
              <span className="text-[#a3e635]">Games Begin.</span>
            </h2>
            <p className="max-w-xs text-sm leading-relaxed text-[#a7c4b1]">
              Find your game, book local turfs, and play with your squad.
            </p>
          </div>

          {/* Platform Links */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/60">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {PLATFORM_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-[#c9dacf] transition-colors hover:text-[#a3e635]">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/60">
              Company
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {COMPANY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-[#c9dacf] transition-colors hover:text-[#a3e635]">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Social */}
          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/60">
              Connect
            </h3>
            <div className="mt-4 flex flex-wrap gap-2.5">
              {SOCIAL_LINKS.map((social) =>
                social.url ? (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.name}
                    className="flex size-9 items-center justify-center rounded-full border border-[#244231] bg-[#112c1d] text-white transition-colors hover:border-[#a3e635]"
                  >
                    <SocialIcon id={social.id} />
                  </a>
                ) : (
                  <span
                    key={social.id}
                    aria-disabled="true"
                    title={`${social.name} — ${social.statusLabel}`}
                    className="flex size-9 cursor-not-allowed items-center justify-center rounded-full border border-[#244231] bg-[#112c1d] text-[#7fa08b]"
                  >
                    <SocialIcon id={social.id} />
                  </span>
                )
              )}
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#1b3a29] pt-6 text-xs text-[#7fa08b] sm:flex-row sm:items-center">
          <p>&copy; {currentYear} TeamUp. All rights reserved.</p>
          <p>Sports Partner Finder &amp; Turf Discovery</p>
        </div>
      </div>
    </footer>
  );
}
