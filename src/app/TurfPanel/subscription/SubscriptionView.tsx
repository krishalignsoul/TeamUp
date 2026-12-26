"use client";

import Link from "next/link";
import { DataTable, DetailList, PageHeader, Panel, PRIMARY_BUTTON, SECONDARY_BUTTON, StatusChip, TEXT_LINK } from "@/components/PanelUI/PanelUI";
import { TURF_ROUTES } from "@/constants/routes";
import { SUBSCRIPTION_PLANS } from "@/content/TurfPanel/business";
import { DEMO_TODAY } from "@/content/TurfPanel/grounds";
import { formatDate, formatMoney } from "@/lib/turfPanel";
import { useTurfData } from "@/app/TurfPanel/layout/TurfDataProvider";

export default function SubscriptionView() {
  const { subscription, fees, payments } = useTurfData();
  const current = SUBSCRIPTION_PLANS.find((plan) => plan.id === subscription.planId);
  const isActive = subscription.endsOn >= DEMO_TODAY;

  return (
    <div className="space-y-4">
      <PageHeader title="Subscription" description="Your plan, platform fees and past payments." />

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Panel title="My subscription" action={<StatusChip status={isActive ? "Active" : "Expired"} />}>
          <p className="text-xl font-bold text-heading">{current?.name}</p>
          <p className="mb-4 text-sm text-secondary-text">{current?.benefits.join(", ")}</p>
          <DetailList
            items={[
              { label: "Started", value: formatDate(subscription.startsOn) },
              { label: isActive ? "Active until" : "Expired on", value: formatDate(subscription.endsOn) },
            ]}
          />
          <Link href={`${TURF_ROUTES.payment}?type=plan&id=${subscription.planId}`} className={`${PRIMARY_BUTTON} mt-4`}>Renew plan</Link>
        </Panel>

        <Panel title="Platform fees">
          <ul className="divide-y divide-border">
            {fees.map((fee) => (
              <li key={fee.id} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                <div>
                  <p className="text-sm font-medium text-heading">{fee.description}</p>
                  <p className="text-xs text-secondary-text">
                    {formatMoney(fee.amount)}, {fee.paidOn ? `paid on ${formatDate(fee.paidOn)}` : `due on ${formatDate(fee.dueOn)}`}
                  </p>
                </div>
                {fee.paidOn ? (
                  <StatusChip status="Paid" />
                ) : (
                  <Link href={`${TURF_ROUTES.payment}?type=fee&id=${fee.id}`} className={`${TEXT_LINK} shrink-0`}>Pay fee</Link>
                )}
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Plans" note="A new plan starts as soon as the payment is verified.">
        <ul className="grid gap-4 md:grid-cols-3">
          {SUBSCRIPTION_PLANS.map((plan) => {
            const isCurrent = isActive && plan.id === subscription.planId;
            return (
              <li key={plan.id} className={`flex flex-col rounded-xl border bg-background p-4 ${isCurrent ? "border-emerald" : "border-border"}`}>
                <h3 className="text-base font-bold text-heading">{plan.name}</h3>
                <p className="text-sm text-secondary-text">{plan.description}</p>
                <p className="mt-3 text-2xl font-bold text-heading">
                  {formatMoney(plan.price)} <span className="text-xs font-medium text-secondary-text">for {plan.months} {plan.months === 1 ? "month" : "months"}</span>
                </p>
                <ul className="mt-3 mb-4 list-disc space-y-1 pl-4 text-sm text-body-text">
                  {plan.benefits.map((benefit) => <li key={benefit}>{benefit}</li>)}
                </ul>
                {isCurrent ? (
                  <p className="mt-auto flex min-h-9 items-center text-sm font-semibold text-(--accent)">Your current plan</p>
                ) : (
                  <Link href={`${TURF_ROUTES.payment}?type=plan&id=${plan.id}`} className={`${SECONDARY_BUTTON} mt-auto`}>Choose {plan.name}</Link>
                )}
              </li>
            );
          })}
        </ul>
      </Panel>

      <Panel title="Payment history">
        <DataTable label="Payment history" columns={["Payment", "For", "Paid with", "Amount", "Date", "Status"]}>
          {payments.map((item) => (
            <tr key={item.id}>
              <td className="font-semibold text-heading">{item.id}</td>
              <td>{item.description}</td>
              <td>{item.method}</td>
              <td className="tabular-nums">{formatMoney(item.amount)}</td>
              <td className="whitespace-nowrap">{formatDate(item.date)}</td>
              <td><StatusChip status={item.status} /></td>
            </tr>
          ))}
        </DataTable>
      </Panel>
    </div>
  );
}
