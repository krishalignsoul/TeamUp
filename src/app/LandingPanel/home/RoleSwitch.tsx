"use client";

import { useState } from "react";
import { CAPABILITIES, whyTeamUp } from "@/content/LandingPanel/Home/introduction";

const ROLES = ["player", "host", "owner"] as const;

/** Pick who you are and the parts of TeamUp made for you light up. */
export default function RoleSwitch() {
  const [role, setRole] = useState<(typeof ROLES)[number]>("player");

  return (
    <div className="mt-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
        <span id="role-label" className="text-2xl font-medium tracking-[-.03em] text-[#0f1a14] sm:text-3xl">
          {whyTeamUp.choose}
        </span>
        <div role="group" aria-labelledby="role-label" className="flex self-start rounded-full bg-[#e6ece6] p-1.5">
          {ROLES.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={role === item}
              onClick={() => setRole(item)}
              className={`rounded-full px-4 py-3 text-base font-semibold transition-colors duration-300 sm:px-7 sm:text-xl ${
                role === item ? "bg-[#0b1f14] text-white" : "text-[#3d5246] hover:text-[#0f1a14]"
              }`}
            >
              {whyTeamUp[item]}
            </button>
          ))}
        </div>
      </div>

      <ul className="mt-8">
        {CAPABILITIES.map((item, idx) => {
          const isOn = item[role];
          return (
            <li
              key={item.id}
              className={`relative border-b border-[#d5e0d9] py-4 transition-colors duration-500 md:grid md:grid-cols-[1.5fr_1fr] md:items-center md:gap-8 md:py-5 ${
                isOn ? "text-[#0f1a14]" : "text-[#7d8d83]"
              }`}
              style={{ transitionDelay: `${idx * 45}ms` }}
            >
              <h3 className="relative w-fit whitespace-nowrap text-3xl font-medium leading-[1.05] tracking-[-.05em] sm:text-[2.6rem] lg:text-6xl">
                <span
                  aria-hidden="true"
                  className={`absolute -inset-x-2 bottom-[.02em] top-[.3em] origin-left bg-[#bef264] transition-transform duration-500 ease-out motion-reduce:transition-none ${
                    isOn ? "scale-x-100" : "scale-x-0"
                  }`}
                  style={{ transitionDelay: `${idx * 45}ms` }}
                />
                <span className="relative">{item.title}</span>
              </h3>
              <p className="mt-3 max-w-[40ch] text-pretty text-base leading-relaxed md:mt-0">{isOn ? item.description : whyTeamUp.no}</p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
