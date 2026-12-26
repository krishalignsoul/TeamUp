"use client";

import Link from "next/link";
import { useState } from "react";
import { useUserData } from "@/app/UserPanel/layout/UserDataProvider";
import { StageHeader } from "@/components/GroundStage/GroundStage";
import { Block, KEY_BUTTON, LINE_BUTTON, PageBody, Rows } from "@/components/PlayerUI/PlayerUI";
import { EmptyState, Field, INPUT_CLASS, Modal, Notice, StatusChip, Tabs } from "@/components/PanelUI/PanelUI";
import { USER_ROUTES } from "@/constants/routes";
import { COMMISSION_PERCENT, MINIMUM_WITHDRAWAL } from "@/content/UserPanel/account";
import { formatDate, formatMoney } from "@/lib/turfPanel";

const TABS = [
  { id: "All", label: "All" },
  { id: "Coins", label: "Coins" },
  { id: "Earnings", label: "Host earnings" },
  { id: "Razorpay", label: "Razorpay" },
] as const;

export default function Wallet() {
  const { wallet, ledger } = useUserData();
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("All");
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const shown = ledger.filter((entry) => tab === "All" || entry.pocket === tab);
  const canWithdraw = wallet.released >= MINIMUM_WITHDRAWAL;

  return (
    <>
      <StageHeader
        size="tall"
        shot={{ view: "coins", sport: "football", hour: 20, coins: { gold: wallet.coins, silver: wallet.held + wallet.released } }}
        above="Your TeamUp coins"
        title={wallet.coins.toLocaleString("en-IN")}
        description={<>One coin pays for ₹1 of any booking, match or entry.<br />Gold is your coins. Silver is what you earned as a host.</>}
      >
        <Link href={USER_ROUTES.turfs} className={KEY_BUTTON}>Spend on a ground</Link>
      </StageHeader>
      <PageBody>
        <Block title="Host earnings" note={`After the ${COMMISSION_PERCENT}% TeamUp commission`}>
          <div className="grid divide-y divide-border rounded-2xl border border-border bg-card sm:grid-cols-2 sm:divide-x sm:divide-y-0">
            <div className="p-5">
              <p className="text-3xl font-bold tracking-tight text-heading">{formatMoney(wallet.held)}</p>
              <p className="mt-1 font-semibold text-heading">On hold</p>
              <p className="text-sm text-secondary-text">Released when each match ends.</p>
            </div>
            <div className="flex flex-wrap items-end justify-between gap-4 p-5">
              <div>
                <p className="text-3xl font-bold tracking-tight text-heading">{formatMoney(wallet.released)}</p>
                <p className="mt-1 font-semibold text-heading">Ready to withdraw</p>
                <p className="text-sm text-secondary-text">{canWithdraw ? "Sent to your bank account." : `You can withdraw from ${formatMoney(MINIMUM_WITHDRAWAL)}.`}</p>
              </div>
              <button type="button" disabled={!canWithdraw} onClick={() => setIsWithdrawing(true)} className={KEY_BUTTON}>Withdraw</button>
            </div>
          </div>
        </Block>

        <Block title="Transactions" action={<Tabs label="Transactions" active={tab} onChange={setTab} items={TABS.map((item) => ({ ...item }))} />}>
          {shown.length === 0 ? (
            <EmptyState title="Nothing here yet" text="Payments, refunds and earnings show up as they happen." />
          ) : (
            <Rows label="Transactions">
              {shown.map((entry) => (
                <li key={entry.id} className="relative flex items-center gap-4 px-4 py-3.5 transition-colors hover:bg-[#a3e635]/8 sm:px-5">
                  <div className="min-w-0 flex-1 text-sm">
                    <Link href={`${USER_ROUTES.transactionDetails}?id=${entry.id}`} className="font-bold text-heading outline-none after:absolute after:inset-0 focus-visible:after:outline-3 focus-visible:after:-outline-offset-3 focus-visible:after:outline-[#65a30d]">{entry.title}</Link>
                    <p className="text-secondary-text">{entry.kind}, {formatDate(entry.date)}</p>
                  </div>
                  {entry.status !== "Completed" && <StatusChip status={entry.status} />}
                  <p className={`text-right font-bold whitespace-nowrap tabular-nums ${entry.amount > 0 ? "text-(--accent)" : "text-heading"}`}>
                    {entry.amount > 0 ? "+" : "−"}{formatMoney(Math.abs(entry.amount))}
                    <span className="block text-xs font-medium text-secondary-text">{entry.pocket}</span>
                  </p>
                </li>
              ))}
            </Rows>
          )}
        </Block>
      </PageBody>
      {isWithdrawing && <WithdrawDialog onClose={() => setIsWithdrawing(false)} />}
    </>
  );
}

function WithdrawDialog({ onClose }: { onClose: () => void }) {
  const { wallet, payoutAccounts, addEntry, notify } = useUserData();
  const accounts = payoutAccounts.filter((item) => item.status === "Verified");
  const [amount, setAmount] = useState(String(wallet.released));
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? "");
  const [error, setError] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = Number(amount);
    const account = accounts.find((item) => item.id === accountId);
    if (!account) return setError("You need a verified bank account.");
    if (!Number.isInteger(value) || value < MINIMUM_WITHDRAWAL) return setError(`Enter a whole amount of at least ${formatMoney(MINIMUM_WITHDRAWAL)}.`);
    if (value > wallet.released) return setError(`You can withdraw up to ${formatMoney(wallet.released)}.`);
    addEntry({ kind: "Withdrawal", title: `To ${account.maskedNumber}`, amount: -value, pocket: "Earnings", status: "Pending", reference: "", note: "Waiting for TeamUp to send it to your bank." });
    notify(`${formatMoney(value)} is on its way to ${account.maskedNumber}.`);
    onClose();
  };

  return (
    <Modal title="Withdraw earnings" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Field label="Amount (₹)" htmlFor="withdraw-amount" hint={`${formatMoney(wallet.released)} is ready. Money on hold is not included.`}>
          <input id="withdraw-amount" type="number" inputMode="numeric" value={amount} onChange={(event) => { setAmount(event.target.value); setError(""); }} className={INPUT_CLASS} />
        </Field>
        <Field label="Bank account" htmlFor="withdraw-account">
          <select id="withdraw-account" value={accountId} onChange={(event) => setAccountId(event.target.value)} className={INPUT_CLASS}>
            {accounts.map((item) => <option key={item.id} value={item.id}>{item.holder}, {item.maskedNumber}</option>)}
          </select>
        </Field>
        {error && <div role="alert"><Notice tone="error">{error}</Notice></div>}
        <div className="flex flex-wrap justify-end gap-3">
          <button type="button" onClick={onClose} className={LINE_BUTTON}>Not now</button>
          <button type="submit" className={KEY_BUTTON}>Withdraw</button>
        </div>
      </form>
    </Modal>
  );
}
