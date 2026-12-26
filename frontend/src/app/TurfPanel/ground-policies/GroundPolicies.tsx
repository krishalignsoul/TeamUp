"use client";

import Link from "next/link";
import { useState } from "react";
import {
  DataTable,
  EmptyState,
  Field,
  INPUT_CLASS,
  Notice,
  PageHeader,
  Panel,
  PRIMARY_BUTTON,
  StatusChip,
  Tabs,
  TEXTAREA_CLASS,
} from "@/components/PanelUI/PanelUI";
import { TURF_ROUTES } from "@/constants/routes";
import { HOSTED_MATCHES } from "@/content/TurfPanel/bookings";
import { DEMO_TODAY } from "@/content/TurfPanel/grounds";
import { policyContent } from "@/content/TurfPanel/policies";
import type { Ground, PolicyVersion } from "@/content/TurfPanel/turf.types";
import { formatDate, formatDay, getRequiredPlayers } from "@/lib/turfPanel";
import { useTurfData } from "@/app/TurfPanel/layout/TurfDataProvider";

type PolicyTab = "cancellation" | "attendance" | "terms";

const POLICY_TABS: { id: PolicyTab; label: string }[] = [
  { id: "cancellation", label: "Cancellation" },
  { id: "attendance", label: "Minimum attendance" },
  { id: "terms", label: "Terms and conditions" },
];

export default function GroundPolicies() {
  const { grounds, policies } = useTurfData();
  const [groundId, setGroundId] = useState(grounds[0]?.id ?? "");
  const ground = grounds.find((item) => item.id === groundId);

  if (!ground) {
    return (
      <EmptyState title="No grounds yet" text="Add a ground before you set its policies.">
        <Link href={TURF_ROUTES.groundEditor} className={PRIMARY_BUTTON}>Add ground</Link>
      </EmptyState>
    );
  }

  const versions = policies.filter((item) => item.groundId === groundId).sort((a, b) => b.version - a.version);

  return (
    <div className="space-y-4">
      <PageHeader title="Ground Policies" description={policyContent.versionRule}>
        <select aria-label="Ground" value={groundId} onChange={(event) => setGroundId(event.target.value)} className={`${INPUT_CLASS} w-52!`}>
          {grounds.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </PageHeader>
      <PolicyForm key={`${groundId}-${versions[0]?.version ?? 0}`} ground={ground} versions={versions} />
    </div>
  );
}

function PolicyForm({ ground, versions }: { ground: Ground; versions: PolicyVersion[] }) {
  const { bookings, setPolicies, notify } = useTurfData();
  const active = versions.find((item) => item.status === "Approved");
  const pending = versions.find((item) => item.status === "Pending");
  const latest = versions[0];
  const base = pending ?? active ?? latest;
  const [tab, setTab] = useState<PolicyTab>("cancellation");
  const [form, setForm] = useState({
    earlyHours: String(base?.cancellationRules[0].hoursBefore ?? 24),
    earlyRefund: String(base?.cancellationRules[0].refundPercent ?? 100),
    lateHours: String(base?.cancellationRules[1].hoursBefore ?? 6),
    lateRefund: String(base?.cancellationRules[1].refundPercent ?? 50),
    lastRefund: String(base?.cancellationRules[2].refundPercent ?? 0),
    minimumAttendance: String(base?.minimumAttendance ?? 50),
    attendanceRefund: String(base?.attendanceRefund ?? 30),
    terms: base?.terms ?? "",
  });
  const [groupSize, setGroupSize] = useState("14");
  const [error, setError] = useState("");

  const update = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  };

  const numberInput = (key: Exclude<keyof typeof form, "terms">, label: string, max?: number) => (
    <Field label={label} htmlFor={`policy-${key}`}>
      <input id={`policy-${key}`} type="number" min="0" max={max} disabled={Boolean(pending)} value={form[key]} onChange={(event) => update(key, event.target.value)} className={INPUT_CLASS} />
    </Field>
  );

  const fail = (nextTab: PolicyTab, message: string) => {
    setTab(nextTab);
    setError(message);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const isPercent = (value: string) => value.trim() !== "" && Number.isInteger(Number(value)) && Number(value) >= 0 && Number(value) <= 100;
    if (![form.earlyRefund, form.lateRefund, form.lastRefund].every(isPercent)) return fail("cancellation", "Refunds must be whole numbers from 0 to 100.");
    if (!(Number(form.lateHours) > 0) || Number(form.earlyHours) <= Number(form.lateHours)) return fail("cancellation", "The first time limit must be longer than the second, and both must be above 0.");
    if (Number(form.earlyRefund) < Number(form.lateRefund) || Number(form.lateRefund) < Number(form.lastRefund)) return fail("cancellation", "A later cancellation cannot get a bigger refund.");
    if (![form.minimumAttendance, form.attendanceRefund].every(isPercent)) return fail("attendance", "Percentages must be whole numbers from 0 to 100.");
    if (!form.terms.trim()) return fail("terms", "Enter the terms for this ground.");

    const version = (latest?.version ?? 0) + 1;
    setPolicies((prev) => [
      ...prev,
      {
        id: `pv-${ground.id}-${version}`,
        groundId: ground.id,
        version,
        status: "Pending",
        submittedOn: DEMO_TODAY,
        cancellationRules: [
          { hoursBefore: Number(form.earlyHours), refundPercent: Number(form.earlyRefund) },
          { hoursBefore: Number(form.lateHours), refundPercent: Number(form.lateRefund) },
          { hoursBefore: 0, refundPercent: Number(form.lastRefund) },
        ],
        minimumAttendance: Number(form.minimumAttendance),
        attendanceRefund: Number(form.attendanceRefund),
        terms: form.terms.trim(),
      },
    ]);
    notify(`Version ${version} for ${ground.name} was sent to Admin for approval.`);
  };

  const exactPlayers = (Number(groupSize) * Number(form.minimumAttendance)) / 100;
  const matches = HOSTED_MATCHES.filter(
    (item) =>
      item.groundId === ground.id && !bookings.some((booking) => booking.matchTitle === item.title && booking.status === "Cancelled"),
  );

  return (
    <>
      {pending && (
        <Notice tone="warning">
          Version {pending.version} is waiting for Admin. You can send another change after it is reviewed.
          {active && ` Bookings use version ${active.version} until then.`}
        </Notice>
      )}
      {!pending && latest?.status === "Rejected" && (
        <Notice tone="error">
          <p className="font-semibold">Admin rejected version {latest.version}</p>
          <p className="mt-1">{latest.rejectionReason}</p>
        </Notice>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Tabs label="Policy sections" items={POLICY_TABS} active={tab} onChange={setTab} />

        {tab === "cancellation" && (
          <Panel title="Refund when a customer cancels a turf booking">
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                {numberInput("earlyHours", "Cancels at least this many hours before")}
                {numberInput("earlyRefund", "Refund (%)", 100)}
                {numberInput("lateHours", "Otherwise, at least this many hours before")}
                {numberInput("lateRefund", "Refund (%)", 100)}
                <p className="self-center text-sm text-body-text">Cancels later than that, before the slot starts</p>
                {numberInput("lastRefund", "Refund (%)", 100)}
              </div>
              <ul className="list-disc space-y-1.5 pl-5 text-sm text-secondary-text">
                <li>{policyContent.ownerCancelRule}</li>
                <li>{policyContent.adminRule}</li>
              </ul>
            </div>
          </Panel>
        )}

        {tab === "attendance" && (
          <div className="grid items-start gap-4 lg:grid-cols-2">
            <Panel title="Minimum attendance" note="The host sees this rule before booking.">
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  {numberInput("minimumAttendance", "Players who must join (%)", 100)}
                  {numberInput("attendanceRefund", "Refund if fewer join (%)", 100)}
                </div>
                <div className="rounded-xl border border-border bg-background p-4">
                  <Field label="Try it with a player limit of" htmlFor="policy-size">
                    <input id="policy-size" type="number" min="1" value={groupSize} onChange={(event) => setGroupSize(event.target.value)} className={INPUT_CLASS} />
                  </Field>
                  <p className="mt-3 text-sm text-heading">
                    {form.minimumAttendance || 0}% of {groupSize || 0} is {Number(exactPlayers.toFixed(2))}, so{" "}
                    <strong>{getRequiredPlayers(Number(groupSize), Number(form.minimumAttendance))} players</strong> must join.
                  </p>
                  <p className="mt-1 text-xs text-secondary-text">{policyContent.roundingNote}</p>
                </div>
              </div>
            </Panel>

            <Panel title="Matches on this ground" note={active ? `Checked against approved version ${active.version}. Counts confirmed players, guests and a playing host.` : "No approved policy yet."}>
              {!active || matches.length === 0 ? (
                <p className="text-sm text-secondary-text">No matches to check.</p>
              ) : (
                <ul className="divide-y divide-border">
                  {matches.map((match) => {
                    const required = getRequiredPlayers(match.capacity, active.minimumAttendance);
                    return (
                      <li key={match.id} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                        <div>
                          <p className="text-sm font-semibold text-heading">{match.title}</p>
                          <p className="text-xs text-secondary-text">{match.host}, {formatDay(match.date)}</p>
                        </div>
                        <p className="shrink-0 text-right text-sm text-heading">
                          {match.confirmed} of {required} needed
                          <span className={`block text-xs font-semibold ${match.confirmed < required ? "text-(--danger)" : "text-(--accent)"}`}>
                            {match.confirmed < required ? `${required - match.confirmed} short` : "Minimum met"}
                          </span>
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Panel>
          </div>
        )}

        {tab === "terms" && (
          <Panel title="Terms and conditions" note="Customers read and accept these before they confirm a booking.">
            <Field label="Terms for this ground" htmlFor="policy-terms">
              <textarea id="policy-terms" disabled={Boolean(pending)} value={form.terms} onChange={(event) => update("terms", event.target.value)} className={`${TEXTAREA_CLASS} min-h-48!`} />
            </Field>
          </Panel>
        )}

        {error && <div role="alert"><Notice tone="error">{error}</Notice></div>}
        <div className="flex flex-wrap items-center justify-end gap-3">
          <p className="text-xs text-secondary-text">All three sections are sent together as one version.</p>
          <button type="submit" disabled={Boolean(pending)} className={PRIMARY_BUTTON}>Send for approval</button>
        </div>
      </form>

      <Panel title="Version history">
        {versions.length === 0 ? (
          <p className="text-sm text-secondary-text">No versions yet. Send the first one above.</p>
        ) : (
          <DataTable label="Policy versions" columns={["Version", "Sent", "Cancellation refunds", "Attendance rule", "Status"]}>
            {versions.map((item) => (
              <tr key={item.id}>
                <td className="font-semibold text-heading">{item.version}</td>
                <td className="whitespace-nowrap">{formatDate(item.submittedOn)}</td>
                <td>{item.cancellationRules.map((rule) => (rule.hoursBefore ? `${rule.hoursBefore}h: ${rule.refundPercent}%` : `Later: ${rule.refundPercent}%`)).join(", ")}</td>
                <td>{item.minimumAttendance}% must join, {item.attendanceRefund}% refund</td>
                <td><StatusChip status={item.status} /></td>
              </tr>
            ))}
          </DataTable>
        )}
      </Panel>
    </>
  );
}
