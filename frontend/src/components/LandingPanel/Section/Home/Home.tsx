import Image from "next/image";
import Link from "next/link";
import { ASSETS, LANDING_ROUTES } from "@/constants/LandingPanel";
import Introduction from "@/components/LandingPanel/Section/Home/Introduction";
import OpeningBanner from "@/components/LandingPanel/Section/Home/OpeningBanner";
import RecentMatches from "@/components/LandingPanel/Section/Home/RecentMatches";
import Reviews from "@/components/LandingPanel/Section/Home/Reviews";
import Tournaments from "@/components/LandingPanel/Section/Home/Tournaments";
import TurfBooking from "@/components/LandingPanel/Section/Home/TurfBooking";

export default function Home() {
  return (
    <>
      <OpeningBanner />
      <Introduction />
      <TurfBooking />
      <RecentMatches />
      <Tournaments />

      {/* Squad Up Section */}
      <section id="squad-up" className="scroll-mt-24 border-t border-white/60 py-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
          <div className="liquid-glass grid items-center gap-10 rounded-[30px] p-7 sm:p-12 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-5 lg:col-span-6">
              <h2 className="text-3xl font-bold leading-tight text-[#0f1a14] sm:text-4xl">
                Games are better with friends.
              </h2>
              <p className="text-base leading-relaxed text-[#4b6355]">
                Bring your friends into any turf plan, open match, or tournament team without
                juggling messy group chats.
              </p>

              <ul className="space-y-2.5 text-sm text-[#4b6355]">
                <li className="flex items-center gap-2.5">
                  <span className="font-bold text-[#16a34a]">&#10003;</span>
                  Invite friends by link or username
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="font-bold text-[#16a34a]">&#10003;</span>
                  Track who is in and who is still needed
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="font-bold text-[#16a34a]">&#10003;</span>
                  Keep match time, venue, and squad details together
                </li>
              </ul>

              <div className="pt-2">
                <Link
                  href={LANDING_ROUTES.SIGNUP}
                  className="liquid-gloss-btn inline-flex items-center justify-center rounded-full bg-[#0b1f14] px-6 py-3 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#163a26]"
                >
                  Create a squad
                </Link>
              </div>
            </div>

            {/* Clean Invite Preview */}
            <div className="rounded-[22px] border border-[#e3e8e4] bg-white p-6 shadow-sm lg:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e3e8e4] pb-4">
                <h3 className="text-base font-bold text-[#0f1a14]">Add friends to this game</h3>
                <span className="rounded-full bg-[#e8f8ee] px-3 py-1 text-xs font-semibold text-[#15803d]">
                  Greenfield Arena &middot; 7 PM
                </span>
              </div>

              <div className="mt-4 space-y-3">
                {[
                  { initials: "AK", name: "Aarav K.", bg: "bg-[#16a34a]", added: true },
                  { initials: "RS", name: "Riya S.", bg: "bg-[#2563eb]", added: false },
                  { initials: "MP", name: "Meera P.", bg: "bg-[#0f766e]", added: false },
                ].map((friend) => (
                  <div key={friend.name} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex size-9 items-center justify-center rounded-full text-xs font-semibold text-white ${friend.bg}`}
                      >
                        {friend.initials}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#0f1a14]">{friend.name}</p>
                        <p className="text-xs text-[#6b8576]">Played 6 games together</p>
                      </div>
                    </div>
                    {friend.added ? (
                      <span className="rounded-full bg-[#e8f8ee] px-3.5 py-1 text-xs font-semibold text-[#15803d]">
                        Added
                      </span>
                    ) : (
                      <span className="rounded-full border border-[#d5ddd7] px-3.5 py-1 text-xs font-semibold text-[#0f1a14]">
                        Invite
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-5 flex items-center justify-between rounded-[14px] bg-[#f8faf8] px-4 py-3">
                <div>
                  <p className="text-sm font-semibold text-[#0f1a14]">Split cost equally</p>
                  <p className="text-xs text-[#6b8576]">4 players &middot; ₹300 each</p>
                </div>
                <Image
                  src={ASSETS.FIGMA.TOGGLE_ON}
                  alt="Split cost toggle"
                  width={44}
                  height={26}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <Reviews />
    </>
  );
}
