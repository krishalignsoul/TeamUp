import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";
import { squadUp } from "@/content/LandingPanel/Home/squadUp";

export default function SquadUp() {
  return (
    <section id="squad-up" className="scroll-mt-24 border-t border-white/60 py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="liquid-glass grid items-center gap-10 rounded-[30px] p-7 sm:p-12 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-5 lg:col-span-6">
            <h2 className="text-3xl font-bold leading-tight text-[#0f1a14] sm:text-4xl">
              {squadUp.title}
            </h2>
            <p className="text-base leading-relaxed text-[#4b6355]">
              {squadUp.description}
            </p>

            <ul className="space-y-2.5 text-sm text-[#4b6355]">
              <li className="flex items-center gap-2.5">
                <span className="font-bold text-[#16a34a]">&#10003;</span>
                {squadUp.inviteBenefit}
              </li>
              <li className="flex items-center gap-2.5">
                <span className="font-bold text-[#16a34a]">&#10003;</span>
                {squadUp.trackBenefit}
              </li>
              <li className="flex items-center gap-2.5">
                <span className="font-bold text-[#16a34a]">&#10003;</span>
                {squadUp.detailsBenefit}
              </li>
            </ul>

            <div className="pt-2">
              <Link
                href={ROUTES.signup}
                className="liquid-gloss-btn inline-flex items-center justify-center rounded-full bg-[#0b1f14] px-6 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#163a26]"
              >
                {squadUp.create}
              </Link>
            </div>
          </div>

          {/* Clean Invite Preview */}
          <div className="rounded-[22px] border border-[#e3e8e4] bg-white p-6 shadow-sm lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e3e8e4] pb-4">
              <h3 className="text-base font-bold text-[#0f1a14]">{squadUp.inviteTitle}</h3>
              <span className="rounded-full bg-[#e8f8ee] px-3 py-1 text-xs font-semibold text-[#15803d]">
                {squadUp.venue}
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {squadUp.friends.map((friend) => (
                <div key={friend.name} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex size-9 items-center justify-center rounded-full text-xs font-semibold text-white ${friend.bg}`}
                    >
                      {friend.initials}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#0f1a14]">{friend.name}</p>
                      <p className="text-xs text-[#6b8576]">{squadUp.games}</p>
                    </div>
                  </div>
                  {friend.added ? (
                    <span className="rounded-full bg-[#e8f8ee] px-3.5 py-1 text-xs font-semibold text-[#15803d]">
                      {squadUp.added}
                    </span>
                  ) : (
                    <span className="rounded-full border border-[#d5ddd7] px-3.5 py-1 text-xs font-semibold text-[#0f1a14]">
                      {squadUp.invite}
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div className="mt-5 flex items-center justify-between rounded-[14px] bg-[#f8faf8] px-4 py-3">
              <div>
                <p className="text-sm font-semibold text-[#0f1a14]">{squadUp.split}</p>
                <p className="text-xs text-[#6b8576]">{squadUp.price}</p>
              </div>
              <Image
                src={squadUp.toggleIcon}
                alt={squadUp.toggleAlt}
                width={44}
                height={26}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
