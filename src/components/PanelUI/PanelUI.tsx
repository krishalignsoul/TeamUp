"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

export const INPUT_CLASS =
  "mt-1 h-10 w-full rounded-xl border border-border bg-background px-3 text-sm text-heading outline-none placeholder:text-secondary-text focus:border-emerald focus-visible:ring-2 focus-visible:ring-emerald/40 aria-invalid:border-error disabled:cursor-not-allowed disabled:opacity-60";
export const TEXTAREA_CLASS = `${INPUT_CLASS} h-auto! min-h-24 py-2.5`;

const BUTTON_BASE =
  "inline-flex min-h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald disabled:cursor-not-allowed disabled:opacity-50";
export const PRIMARY_BUTTON = `${BUTTON_BASE} bg-button-gradient text-white shadow-sm shadow-dark-forest/25 hover:brightness-110`;
export const SECONDARY_BUTTON = `${BUTTON_BASE} border border-border bg-card text-heading hover:border-emerald`;
export const DANGER_BUTTON = `${BUTTON_BASE} border border-error/50 bg-card text-(--danger) hover:border-error`;
export const TEXT_LINK = "cursor-pointer text-xs font-semibold text-(--accent) hover:underline";

const STATUS_COLORS: Record<string, string> = {
  Approved: "var(--color-success)",
  Confirmed: "var(--color-success)",
  Completed: "var(--color-information)",
  Published: "var(--color-success)",
  Paid: "var(--color-success)",
  Verified: "var(--color-success)",
  Available: "var(--color-success)",
  Active: "var(--color-success)",
  Resolved: "var(--color-success)",
  Open: "var(--color-success)",
  Answered: "var(--color-success)",
  Pending: "var(--color-warning)",
  "On hold": "var(--color-warning)",
  Scheduled: "var(--color-information)",
  "In progress": "var(--color-information)",
  Started: "var(--color-information)",
  "Refund started": "var(--color-information)",
  Rejected: "var(--color-error)",
  Cancelled: "var(--color-error)",
  Declined: "var(--color-error)",
  Failed: "var(--color-error)",
  Overdue: "var(--color-error)",
};

export function StatusChip({ status }: { status: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-background px-2.5 py-0.5 text-[11px] font-medium text-heading">
      <span
        className="size-1.5 rounded-full"
        style={{ backgroundColor: STATUS_COLORS[status] ?? "var(--secondary-text)" }}
      />
      {status}
    </span>
  );
}

export function PageHeader({ title, description, children }: { title: string; description: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="font-serif text-2xl font-bold tracking-tight text-heading sm:text-3xl">{title}</h1>
        <p className="mt-1 max-w-2xl text-sm text-secondary-text">{description}</p>
      </div>
      {children && <div className="flex shrink-0 flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}

export function Panel({
  title,
  note,
  action,
  className = "",
  children,
}: {
  title?: string;
  note?: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={`min-w-0 rounded-2xl border border-border bg-card p-4 sm:p-5 ${className}`}>
      {title && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
          <div>
            <h2 className="text-sm font-semibold text-heading">{title}</h2>
            {note && <p className="mt-0.5 text-xs text-secondary-text">{note}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatCard({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <article className="rounded-2xl border border-border bg-card p-4">
      <p className="text-xs font-medium text-secondary-text">{label}</p>
      <p className="mt-1.5 text-2xl font-bold tracking-tight text-heading">{value}</p>
      <p className="mt-0.5 text-xs text-secondary-text">{note}</p>
    </article>
  );
}

export function Tabs<T extends string>({
  label,
  items,
  active,
  onChange,
}: {
  label: string;
  items: { id: T; label: string }[];
  active: T;
  onChange: (id: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex max-w-full overflow-x-auto rounded-xl border border-border bg-background p-0.5 sm:w-fit">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={active === item.id}
          onClick={() => onChange(item.id)}
          className={`min-h-8 cursor-pointer whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-emerald ${
            active === item.id ? "bg-card-hover text-heading shadow-xs ring-1 ring-border" : "text-secondary-text hover:text-heading"
          }`}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}

export function Field({
  label,
  htmlFor,
  hint,
  error,
  className = "",
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`min-w-0 ${className}`}>
      <label htmlFor={htmlFor} className="block text-xs font-semibold text-secondary-text">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} className="mt-1 text-xs font-medium text-(--danger)">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1 text-xs text-secondary-text">{hint}</p>
      )}
    </div>
  );
}

export function Notice({ tone = "info", children }: { tone?: "info" | "warning" | "error"; children: React.ReactNode }) {
  const tones = {
    info: "border-information/40 bg-information/10",
    warning: "border-warning/40 bg-warning/10",
    error: "border-error/40 bg-error/10",
  };
  return <div className={`rounded-xl border px-4 py-3 text-sm text-heading ${tones[tone]}`}>{children}</div>;
}

export function EmptyState({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-border px-4 py-10 text-center">
      <p className="text-sm font-semibold text-heading">{title}</p>
      <p className="mx-auto mt-1 max-w-md text-sm text-secondary-text">{text}</p>
      {children && <div className="mt-4 flex justify-center">{children}</div>}
    </div>
  );
}

export function DetailList({ items }: { items: { label: string; value: React.ReactNode }[] }) {
  return (
    <dl className="divide-y divide-border text-sm">
      {items.map((item) => (
        <div key={item.label} className="flex items-start justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
          <dt className="shrink-0 text-secondary-text">{item.label}</dt>
          <dd className="min-w-0 text-right font-medium break-words text-heading">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function DataTable({ label, columns, children }: { label: string; columns: string[]; children: React.ReactNode }) {
  return (
    <div role="region" aria-label={label} tabIndex={0} className="-mx-4 overflow-x-auto px-4 sm:-mx-5 sm:px-5">
      <table className="w-full min-w-2xl text-left text-sm">
        <thead>
          <tr className="border-b border-border text-xs text-secondary-text">
            {columns.map((column) => (
              <th key={column} scope="col" className="py-2 pr-4 font-medium whitespace-nowrap last:pr-0">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border [&_td]:py-3 [&_td]:pr-4 [&_td:last-child]:pr-0">{children}</tbody>
      </table>
    </div>
  );
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element?.open) element?.showModal();
    return () => element?.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-2xl border border-border bg-card p-5 text-body-text shadow-2xl backdrop:bg-dark-forest/70 backdrop:backdrop-blur-sm sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold text-heading">{title}</h2>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-secondary-text hover:text-heading"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
      </div>
      {children}
    </dialog>
  );
}

/** Photos stay in the browser until file upload is connected. */
export function PhotoPicker({
  photos,
  onChange,
  onError,
  maximum = 6,
}: {
  photos: string[];
  onChange: (photos: string[]) => void;
  onError: (message: string) => void;
  maximum?: number;
}) {
  const addPhotos = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length === 0) return;
    if (files.some((file) => !["image/png", "image/jpeg", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024)) {
      onError("Choose PNG, JPG or WebP photos up to 5 MB each.");
      return;
    }
    if (photos.length + files.length > maximum) {
      onError(`You can add up to ${maximum} photos.`);
      return;
    }
    onChange([...photos, ...files.map((file) => URL.createObjectURL(file))]);
  };

  return (
    <div className="flex flex-wrap gap-3">
      {photos.map((photo, index) => (
        <div key={photo} className="relative h-24 w-36 overflow-hidden rounded-xl border border-border">
          <Image src={photo} alt={`Photo ${index + 1}`} fill sizes="144px" unoptimized={photo.startsWith("blob:")} className="object-cover" />
          {index === 0 && (
            <span className="absolute bottom-1 left-1 rounded-md bg-dark-forest/85 px-1.5 py-0.5 text-[10px] font-semibold text-white">Cover</span>
          )}
          <button
            type="button"
            aria-label={`Remove photo ${index + 1}`}
            onClick={() => onChange(photos.filter((item) => item !== photo))}
            className="absolute top-1 right-1 grid size-7 cursor-pointer place-items-center rounded-lg bg-dark-forest/85 text-white hover:bg-dark-forest"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-3.5">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </div>
      ))}
      {photos.length < maximum && (
        <label className="grid h-24 w-36 cursor-pointer place-items-center rounded-xl border border-dashed border-border bg-background text-xs font-semibold text-heading hover:border-emerald focus-within:outline-2 focus-within:outline-emerald">
          Add photos
          <input type="file" accept="image/png,image/jpeg,image/webp" multiple onChange={addPhotos} className="sr-only" />
        </label>
      )}
    </div>
  );
}
