import Image from "next/image";
import { TEAM_MEMBERS, teamSection } from "@/content/LandingPanel/About/ourTeam";

export default function OurTeam() {
  return (
    <section className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-[#16a34a]">
              {teamSection.eyebrow}
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0f1a14] sm:text-4xl">
              {teamSection.title}
            </h2>
            <p className="mt-3 text-sm text-[#4b6355] sm:text-base">
              {teamSection.description}
            </p>
          </div>
          {TEAM_MEMBERS.some((member) => member.isPlaceholder) && (
            <span className="inline-flex w-fit items-center rounded-full border border-[#e3e8e4] bg-[#f6f8f5] px-3.5 py-1 text-xs font-semibold text-[#4b6355]">
              {teamSection.placeholder}
            </span>
          )}
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {TEAM_MEMBERS.map((member) => (
            <article
              key={member.id}
              className="flex flex-col overflow-hidden rounded-[24px] border border-[#e3e8e4] bg-[#f6f8f5] p-5 transition-colors hover:border-[#16a34a]/50"
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-[18px] bg-[#0b1f14]">
                <Image
                  src={member.photoUrl}
                  alt={member.name}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover"
                />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#0f1a14]">{member.name}</h3>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#16a34a]">
                {member.role}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-[#4b6355]">{member.bio}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
