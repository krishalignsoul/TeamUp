import Image from "next/image";
import Link from "next/link";
import HalftoneWordmark from "./HalftoneWordmark";
import { ROUTES } from "@/constants/routes";
import { SOCIAL_LINKS, footerContent } from "@/content/LandingPanel/footer";
import { PLATFORM_LINKS, COMPANY_LINKS } from "@/config/landingpanel/navigation.config";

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
  return (
    <footer className="relative overflow-hidden bg-[#0b1f14] text-[#a7c4b1]">
      {/* ReactBits-style Halftone Dot-Matrix Background (takes zero layout space) */}
      <HalftoneWordmark text={footerContent.wordmark} />

      <div className="relative z-10 mx-auto max-w-6xl px-5 pb-10 pt-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* TeamUp Brand */}
          <div className="space-y-4 md:col-span-5">
            <Link
              href={ROUTES.home}
              className="inline-flex items-center gap-2.5 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#a3e635]"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-white p-1 shadow-sm">
                <Image
                  src={footerContent.logo}
                  alt={footerContent.logoAlt}
                  width={32}
                  height={32}
                  className="h-8 w-8 object-contain"
                />
              </span>
              <span className="text-xl font-bold tracking-tight text-white">{footerContent.brand}</span>
            </Link>
            <h2 className="text-2xl font-bold leading-snug text-white">
              {footerContent.headingFirstLine}
              <br />
              <span className="text-[#a3e635]">{footerContent.headingSecondLine}</span>
            </h2>
            <p className="max-w-xs text-sm leading-relaxed text-[#a7c4b1]">
              {footerContent.description}
            </p>
          </div>

          {/* Platform Links */}
          <div className="md:col-span-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-white/60">
              {footerContent.platform}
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
              {footerContent.company}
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
              {footerContent.connect}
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
          <p>&copy; {footerContent.year} {footerContent.copyright}</p>
          <p>{footerContent.tagline}</p>
        </div>
      </div>
    </footer>
  );
}
