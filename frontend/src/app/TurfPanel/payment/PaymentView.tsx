"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { DetailList, EmptyState, Field, INPUT_CLASS, Notice, PageHeader, Panel, PRIMARY_BUTTON, SECONDARY_BUTTON, StatusChip, TEXT_LINK } from "@/components/PanelUI/PanelUI";
import { TURF_ROUTES } from "@/constants/routes";
import { SUBSCRIPTION_PLANS } from "@/content/TurfPanel/business";
import { DEMO_TODAY } from "@/content/TurfPanel/grounds";
import type { OwnerPayment } from "@/content/TurfPanel/turf.types";
import { addMonths, downloadText, EARNINGS_FROM_BALANCE, formatDate, formatMoney } from "@/lib/turfPanel";
import { useTurfData } from "@/app/TurfPanel/layout/TurfDataProvider";

const RAZORPAY = "Razorpay";

export default function PaymentView() {
  const searchParams = useSearchParams();
  const { bfcacheId } = useRouter();
  const type = searchParams.get("type");
  const id = searchParams.get("id");

  // Next.js keeps visited pages in memory. This key stops an old receipt from showing for a new payment.
  return <PaymentForm key={`${type}-${id}-${bfcacheId}`} type={type} id={id} />;
}

function PaymentForm({ type, id }: { type: string | null; id: string | null }) {
  const { subscription, setSubscription, fees, setFees, payments, setPayments, balances } = useTurfData();
  const [method, setMethod] = useState(RAZORPAY);
  const [outcome, setOutcome] = useState("success");
  const [processing, setProcessing] = useState(false);
  const [failed, setFailed] = useState(false);
  const [receipt, setReceipt] = useState<OwnerPayment | null>(null);
  const timer = useRef<number>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      timer.current = undefined;
      setProcessing(false);
    },
    [],
  );

  const plan = type === "plan" ? SUBSCRIPTION_PLANS.find((item) => item.id === id) : undefined;
  const fee = type === "fee" ? fees.find((item) => item.id === id) : undefined;

  if (receipt) return <Receipt payment={receipt} />;

  if ((!plan && !fee) || fee?.paidOn) {
    return (
      <EmptyState title={fee ? "This fee is already paid" : "Nothing to pay"} text={fee ? `Paid on ${formatDate(fee.paidOn ?? "")}.` : "Choose a plan or a platform fee first."}>
        <Link href={TURF_ROUTES.subscription} className={SECONDARY_BUTTON}>Subscription</Link>
      </EmptyState>
    );
  }

  const renewing = plan !== undefined && plan.id === subscription.planId && subscription.endsOn >= DEMO_TODAY;
  const amount = plan?.price ?? fee?.amount ?? 0;
  const startsOn = renewing ? subscription.endsOn : DEMO_TODAY;
  const endsOn = plan ? addMonths(startsOn, plan.months) : "";
  const description = plan ? `${plan.name} plan, ${plan.months} ${plan.months === 1 ? "month" : "months"}` : (fee?.description ?? "");
  const shortBalance = method === EARNINGS_FROM_BALANCE && balances.available < amount;

  const finishPayment = () => {
    timer.current = undefined;
    const paid = method !== RAZORPAY || outcome === "success";
    const payment: OwnerPayment = {
      id: `PY-${901 + payments.length}`,
      itemKey: plan ? `plan:${plan.id}:${startsOn}` : `fee:${fee?.id}`,
      description,
      amount,
      method,
      status: paid ? "Paid" : "Failed",
      date: DEMO_TODAY,
    };
    setPayments((prev) => [payment, ...prev]);
    setProcessing(false);
    if (!paid) return setFailed(true);

    if (plan) setSubscription({ planId: plan.id, startsOn: renewing ? subscription.startsOn : DEMO_TODAY, endsOn });
    if (fee) setFees((prev) => prev.map((item) => (item.id === fee.id ? { ...item, paidOn: DEMO_TODAY } : item)));
    setReceipt(payment);
  };

  return (
    <div className="space-y-4">
      <Link href={TURF_ROUTES.subscription} className={TEXT_LINK}>← Subscription</Link>
      <PageHeader title="Payment" description="Check the details before you pay." />

      <form
        className="grid items-start gap-4 lg:grid-cols-2"
        onSubmit={(event) => {
          event.preventDefault();
          // The timer also works as a lock, so a double click cannot pay twice.
          if (timer.current !== undefined || shortBalance) return;
          setFailed(false);
          setProcessing(true);
          timer.current = window.setTimeout(finishPayment, 900);
        }}
      >
        <Panel title="You are paying for">
          <DetailList
            items={[
              { label: "Item", value: description },
              ...(plan ? [{ label: renewing ? "Extends your plan to" : "Active until", value: formatDate(endsOn) }] : []),
              ...(fee ? [{ label: "Due on", value: formatDate(fee.dueOn) }] : []),
              { label: "Total", value: <span className="text-lg font-bold">{formatMoney(amount)}</span> },
            ]}
          />
          {plan && !renewing && subscription.endsOn >= DEMO_TODAY && (
            <p className="mt-3 text-xs text-secondary-text">This replaces your current plan today. The unused days are not refunded in this demo.</p>
          )}
        </Panel>

        <Panel title="Pay with">
          <fieldset disabled={processing} className="space-y-2">
            <legend className="sr-only">Payment method</legend>
            {[
              { id: RAZORPAY, note: "UPI, card or net banking" },
              { id: EARNINGS_FROM_BALANCE, note: `${formatMoney(balances.available)} available` },
            ].map((option) => (
              <label key={option.id} className="flex cursor-pointer items-center gap-3 rounded-xl border border-border bg-background p-3 has-checked:border-emerald">
                <input type="radio" name="payment-method" checked={method === option.id} onChange={() => { setMethod(option.id); setFailed(false); }} className="size-4 accent-emerald" />
                <span className="text-sm">
                  <span className="block font-semibold text-heading">{option.id}</span>
                  <span className="text-xs text-secondary-text">{option.note}</span>
                </span>
              </label>
            ))}
            {method === RAZORPAY && (
              <Field label="Demo result" htmlFor="payment-outcome" hint="Razorpay is not connected yet, so choose what should happen.">
                <select id="payment-outcome" value={outcome} onChange={(event) => setOutcome(event.target.value)} className={INPUT_CLASS}>
                  <option value="success">Payment succeeds</option>
                  <option value="failure">Payment fails</option>
                </select>
              </Field>
            )}
          </fieldset>

          <div role="alert" className="mt-3 empty:hidden">
            {failed && <Notice tone="error">The payment failed and nothing was activated. You can try again.</Notice>}
            {shortBalance && <Notice tone="warning">Your available earnings do not cover this amount.</Notice>}
          </div>

          <button type="submit" disabled={processing || shortBalance} className={`${PRIMARY_BUTTON} mt-4 w-full`}>
            {processing ? "Checking payment…" : `Pay ${formatMoney(amount)}`}
          </button>
        </Panel>
      </form>
    </div>
  );
}

function Receipt({ payment }: { payment: OwnerPayment }) {
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <PageHeader title="Payment complete" description="Your receipt is below." />
      <Panel>
        <DetailList
          items={[
            { label: "Status", value: <StatusChip status={payment.status} /> },
            { label: "Payment", value: payment.id },
            { label: "For", value: payment.description },
            { label: "Paid with", value: payment.method },
            { label: "Date", value: formatDate(payment.date) },
            { label: "Total", value: formatMoney(payment.amount) },
          ]}
        />
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              downloadText(
                `teamup-${payment.id}.txt`,
                [`TeamUp payment receipt (demo)`, "", `Payment: ${payment.id}`, `For: ${payment.description}`, `Paid with: ${payment.method}`, `Date: ${formatDate(payment.date)}`, `Total: ${formatMoney(payment.amount)}`].join("\n"),
              )
            }
            className={SECONDARY_BUTTON}
          >
            Download receipt
          </button>
          <Link href={TURF_ROUTES.subscription} className={PRIMARY_BUTTON}>Back to Subscription</Link>
        </div>
      </Panel>
    </div>
  );
}
