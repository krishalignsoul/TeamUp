"use client";

import { useState } from "react";
import { DataTable, EmptyState, Field, INPUT_CLASS, Modal, Notice, PageHeader, Panel, PRIMARY_BUTTON, SECONDARY_BUTTON, StatCard, StatusChip } from "@/components/PanelUI/PanelUI";
import { MINIMUM_WITHDRAWAL } from "@/content/TurfPanel/business";
import { DEMO_TODAY } from "@/content/TurfPanel/grounds";
import { formatDate, formatMoney } from "@/lib/turfPanel";
import { useTurfData } from "@/app/TurfPanel/layout/TurfDataProvider";

export default function Withdrawals() {
  const { withdrawals, setWithdrawals, payoutAccounts, balances, notify } = useTurfData();
  const verified = payoutAccounts.filter((item) => item.status === "Verified");
  const [accountId, setAccountId] = useState(verified[0]?.id ?? "");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [addingAccount, setAddingAccount] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = Number(amount);
    if (!amount.trim() || !Number.isInteger(value)) return setError("Enter a whole rupee amount.");
    if (value < MINIMUM_WITHDRAWAL) return setError(`The smallest withdrawal is ${formatMoney(MINIMUM_WITHDRAWAL)}.`);
    if (value > balances.available) return setError(`You can withdraw up to ${formatMoney(balances.available)}. Money on hold is not included.`);

    setWithdrawals((prev) => [{ id: `WD-${57 + prev.length}`, accountId, amount: value, requestedOn: DEMO_TODAY, status: "Pending" }, ...prev]);
    setAmount("");
    setError("");
    notify(`Withdrawal of ${formatMoney(value)} requested. The amount is set aside until it is processed.`);
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Withdrawals" description="Move your available earnings to a verified bank account." />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Available" value={formatMoney(balances.available)} note="You can withdraw this now" />
        <StatCard label="Set aside" value={formatMoney(balances.reserved)} note="In pending withdrawal requests" />
        <StatCard label="On hold" value={formatMoney(balances.held)} note="Released after the slot or event ends" />
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Panel title="Request a withdrawal">
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <Field label="Send to" htmlFor="withdraw-account" hint="Only verified accounts can receive money.">
              <select id="withdraw-account" value={accountId} onChange={(event) => setAccountId(event.target.value)} className={INPUT_CLASS}>
                {verified.map((item) => <option key={item.id} value={item.id}>{item.holder} {item.maskedNumber}</option>)}
              </select>
            </Field>
            <Field label="Amount (₹)" htmlFor="withdraw-amount" error={error} hint={`Minimum ${formatMoney(MINIMUM_WITHDRAWAL)}`}>
              <input id="withdraw-amount" type="number" min={MINIMUM_WITHDRAWAL} value={amount} aria-invalid={Boolean(error)} aria-describedby={error ? "withdraw-amount-error" : undefined} onChange={(event) => { setAmount(event.target.value); setError(""); }} className={INPUT_CLASS} />
            </Field>
            <button type="submit" disabled={!accountId} className={PRIMARY_BUTTON}>Request withdrawal</button>
          </form>
        </Panel>

        <Panel title="Bank accounts" action={<button type="button" onClick={() => setAddingAccount(true)} className={SECONDARY_BUTTON}>Add account</button>}>
          <ul className="divide-y divide-border">
            {payoutAccounts.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                <div>
                  <p className="text-sm font-semibold text-heading">{item.holder}</p>
                  <p className="text-xs text-secondary-text">{item.maskedNumber}, IFSC {item.ifsc}</p>
                </div>
                <StatusChip status={item.status} />
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Withdrawal history">
        {withdrawals.length === 0 ? (
          <EmptyState title="No withdrawals yet" text="Your requests appear here." />
        ) : (
          <DataTable label="Withdrawal history" columns={["Request", "Amount", "Bank account", "Requested", "Processed", "Status"]}>
            {withdrawals.map((item) => (
              <tr key={item.id}>
                <td className="font-semibold text-heading">{item.id}</td>
                <td className="font-medium text-heading tabular-nums">{formatMoney(item.amount)}</td>
                <td className="whitespace-nowrap">{payoutAccounts.find((account) => account.id === item.accountId)?.maskedNumber}</td>
                <td className="whitespace-nowrap">{formatDate(item.requestedOn)}</td>
                <td className="whitespace-nowrap">{item.processedOn ? formatDate(item.processedOn) : "Not yet"}</td>
                <td>
                  <StatusChip status={item.status} />
                  {item.reason && <span className="mt-1 block max-w-xs text-xs text-secondary-text">{item.reason}</span>}
                </td>
              </tr>
            ))}
          </DataTable>
        )}
      </Panel>

      {addingAccount && <AccountForm onClose={() => setAddingAccount(false)} />}
    </div>
  );
}

function AccountForm({ onClose }: { onClose: () => void }) {
  const { setPayoutAccounts, notify } = useTurfData();
  const [form, setForm] = useState({ holder: "", number: "", confirmNumber: "", ifsc: "" });
  const [error, setError] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.holder.trim()) return setError("Enter the account holder name.");
    if (!/^\d{9,18}$/.test(form.number)) return setError("Enter an account number of 9 to 18 digits.");
    if (form.number !== form.confirmNumber) return setError("The account numbers do not match.");
    if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(form.ifsc.trim().toUpperCase())) return setError("Enter a valid 11-character IFSC.");

    // Only the last four digits are kept, so the full number never reaches the shared page data.
    setPayoutAccounts((prev) => [
      ...prev,
      { id: `PA-${prev.length + 1}`, holder: form.holder.trim(), maskedNumber: `•••• ${form.number.slice(-4)}`, ifsc: form.ifsc.trim().toUpperCase(), status: "Pending" },
    ]);
    notify("Bank account added. You can use it after it is verified.");
    onClose();
  };

  const fields = [
    { key: "holder", label: "Account holder name", inputMode: "text" },
    { key: "number", label: "Account number", inputMode: "numeric" },
    { key: "confirmNumber", label: "Account number again", inputMode: "numeric" },
    { key: "ifsc", label: "IFSC", inputMode: "text" },
  ] as const;

  return (
    <Modal title="Add Bank Account" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Notice tone="warning">This is a demo. Do not enter real bank details.</Notice>
        {fields.map((field) => (
          <Field key={field.key} label={field.label} htmlFor={`account-${field.key}`}>
            <input
              id={`account-${field.key}`}
              inputMode={field.inputMode}
              autoComplete="off"
              value={form[field.key]}
              onChange={(event) => { setForm((prev) => ({ ...prev, [field.key]: event.target.value })); setError(""); }}
              className={INPUT_CLASS}
            />
          </Field>
        ))}
        {error && <div role="alert"><Notice tone="error">{error}</Notice></div>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className={SECONDARY_BUTTON}>Cancel</button>
          <button type="submit" className={PRIMARY_BUTTON}>Add account</button>
        </div>
      </form>
    </Modal>
  );
}
