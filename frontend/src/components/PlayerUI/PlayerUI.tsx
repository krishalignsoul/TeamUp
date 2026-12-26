import Link from "next/link";
import { USER_ROUTES } from "@/constants/routes";

const BUTTON =
  "inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[10px] px-5 py-2 text-[0.9375rem] font-bold outline-none transition focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-[#65a30d] disabled:cursor-not-allowed disabled:opacity-50";
/** A solid key with an edge underneath, which goes down when you press it. */
export const KEY_BUTTON = `${BUTTON} bg-[#a3e635] text-[#0b1f14] shadow-[0_3px_0_#4c7a0c] hover:bg-[#bef264] active:translate-y-0.5 active:shadow-[0_1px_0_#4c7a0c]`;
export const LINE_BUTTON = `${BUTTON} border-[1.5px] border-border bg-card text-heading hover:border-[#65a30d]`;
export const CHALK_BUTTON = `${BUTTON} border-[1.5px] border-white bg-[#06130c]/55 text-white hover:bg-white hover:text-[#0b1f14]`;
export const STOP_BUTTON = `${BUTTON} border-[1.5px] border-error/60 bg-card text-(--danger) hover:border-error`;
export const LINK = "cursor-pointer text-sm font-semibold text-(--accent) underline-offset-4 hover:underline";

/** Everything under the stage. */
export function PageBody({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-[1240px] space-y-10 px-4 py-8 sm:px-8 sm:py-10">{children}</div>;
}

export function Block({ title, note, action, children, className = "" }: { title: string; note?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <section className={`min-w-0 ${className}`}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-heading">{title}</h2>
          {note && <p className="mt-0.5 text-sm text-secondary-text">{note}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function NotFound({ what, href, label }: { what: string; href: string; label: string }) {
  return (
    <div className="mx-auto max-w-lg px-4 pt-28 pb-24 text-center">
      <h1 className="text-2xl font-bold text-heading">{what} not found</h1>
      <p className="mt-2 text-sm text-secondary-text">It may have been removed, or the link is incomplete.</p>
      <div className="mt-6 flex justify-center gap-3">
        <Link href={href} className={KEY_BUTTON}>{label}</Link>
        <Link href={USER_ROUTES.dashboard} className={LINE_BUTTON}>Dashboard</Link>
      </div>
    </div>
  );
}

/** Rows with one shared outline, instead of a box around each. */
export function Rows({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <ul aria-label={label} className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
      {children}
    </ul>
  );
}

/** The same enamel disc that stands for a player on the 3D pitch. */
export function Disc({ text, tone = "white", size = "size-9 text-xs" }: { text: string; tone?: "white" | "lime" | "yellow" | "orange"; size?: string }) {
  const tones = {
    white: "bg-[#f7f8f3] text-[#0b1f14] shadow-[0_2px_0_#b9c2b8,0_0_0_1px_#cfd7ce]",
    lime: "bg-[#a3e635] text-[#0b1f14] shadow-[0_2px_0_#5f8f14]",
    yellow: "bg-[#ffd166] text-[#3a2500] shadow-[0_2px_0_#b98a1d]",
    orange: "bg-[#ff9f43] text-[#3a1d00] shadow-[0_2px_0_#b8661a]",
  };
  return (
    <span aria-hidden="true" className={`grid shrink-0 place-items-center rounded-full font-bold ${tones[tone]} ${size}`}>
      {text}
    </span>
  );
}
