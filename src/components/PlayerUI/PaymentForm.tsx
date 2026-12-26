"use client";

import { useId, useState } from "react";
import { Field, INPUT_CLASS, Notice } from "@/components/PanelUI/PanelUI";
import { useUserData, type PayMethod } from "@/app/UserPanel/layout/UserDataProvider";
import { COINS, RAZORPAY } from "@/content/UserPanel/account";
import { formatMoney } from "@/lib/turfPanel";
import { KEY_BUTTON } from "./PlayerUI";

interface PaymentFormProps {
  amount: number;
  label: string;
  /** Called once, after the payment went through. */
  onPaid: (method: PayMethod) => void;
  disabled?: boolean;
}

/** Pays through Razorpay or with coins. Nothing is confirmed until the payment is. */
export default function PaymentForm({ amount, label, onPaid, disabled }: PaymentFormProps) {
  const { wallet } = useUserData();
  const [method, setMethod] = useState<PayMethod>(RAZORPAY);
  const [outcome, setOutcome] = useState("success");
  const [error, setError] = useState("");
  const [isPaid, setIsPaid] = useState(false);
  const id = useId();
  const hasCoins = wallet.coins >= amount;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPaid || disabled) return;
    if (method === COINS && !hasCoins) return setError("You do not have enough coins for this.");
    if (method === RAZORPAY && outcome === "failure") return setError("The payment failed. You were not charged, so you can try again.");
    setIsPaid(true);
    onPaid(method);
  };

  const options = [
    { value: RAZORPAY as PayMethod, text: "UPI, card or net banking", off: false },
    { value: COINS as PayMethod, text: `You have ${wallet.coins.toLocaleString("en-IN")} coins${hasCoins ? "" : `, ${(amount - wallet.coins).toLocaleString("en-IN")} short`}`, off: !hasCoins },
  ];

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <fieldset>
        <legend className="text-sm font-semibold text-heading">Pay with</legend>
        <div className="mt-2 grid gap-2">
          {options.map((option) => (
            <label
              key={option.value}
              className={`flex items-center gap-3 rounded-xl border-[1.5px] px-4 py-3 has-checked:border-[#65a30d] has-checked:bg-[#a3e635]/12 ${option.off ? "cursor-not-allowed border-border opacity-60" : "cursor-pointer border-border"}`}
            >
              <input
                type="radio"
                name={`${id}-method`}
                value={option.value}
                checked={method === option.value}
                disabled={option.off}
                onChange={() => {
                  setMethod(option.value);
                  setError("");
                }}
                className="size-4 accent-[#4d7c0f]"
              />
              <span>
                <span className="block text-sm font-semibold text-heading">{option.value}</span>
                <span className="block text-xs text-secondary-text">{option.text}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      {method === RAZORPAY && (
        <Field label="Demo only: payment result" htmlFor={`${id}-result`}>
          <select id={`${id}-result`} value={outcome} onChange={(event) => setOutcome(event.target.value)} className={INPUT_CLASS}>
            <option value="success">Payment succeeds</option>
            <option value="failure">Payment fails</option>
          </select>
        </Field>
      )}
      {error && <div role="alert"><Notice tone="error">{error}</Notice></div>}
      <button type="submit" disabled={isPaid || disabled} className={`${KEY_BUTTON} w-full`}>
        {label} {formatMoney(amount)}
      </button>
    </form>
  );
}
