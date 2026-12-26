"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useUserData } from "@/app/UserPanel/layout/UserDataProvider";
import { StageHeader } from "@/components/GroundStage/GroundStage";
import { Block, LINE_BUTTON, NotFound, PageBody } from "@/components/PlayerUI/PlayerUI";
import { DetailList, StatusChip } from "@/components/PanelUI/PanelUI";
import { USER_ROUTES } from "@/constants/routes";
import { downloadText, formatDate, formatMoney } from "@/lib/turfPanel";

const signed = (value: number) => `${value < 0 ? "−" : ""}${formatMoney(Math.abs(value))}`;

export default function TransactionDetails() {
  const id = useSearchParams().get("id");
  const { me, ledger, matches } = useUserData();
  const entry = ledger.find((item) => item.id === id);
  if (!entry) return <NotFound what="Transaction" href={USER_ROUTES.wallet} label="Wallet" />;

  const match = matches.find((item) => item.id === entry.reference);
  const source = entry.reference.startsWith("BK-")
    ? { label: "Open the booking", href: `${USER_ROUTES.bookingDetails}?id=${entry.reference}` }
    : entry.reference.startsWith("RG-")
      ? { label: "Open my registrations", href: USER_ROUTES.myRegistrations }
      : match
        ? { label: "Open the match", href: `${match.hostId === me ? USER_ROUTES.manageMatch : USER_ROUTES.matchDetails}?id=${match.id}` }
        : null;
  const facts = [
    { label: "Transaction", value: entry.id },
    { label: "Type", value: entry.kind },
    { label: "Date", value: formatDate(entry.date) },
    { label: entry.amount > 0 ? "Added to" : "Taken from", value: entry.pocket },
    ...(entry.reference ? [{ label: "Reference", value: entry.reference }] : []),
  ];

  return (
    <>
      <StageHeader
        shot={{ view: "coins", sport: "football", hour: 20, coins: entry.pocket === "Earnings" ? { gold: 0, silver: Math.abs(entry.amount) } : { gold: Math.abs(entry.amount), silver: 0 } }}
        above={<Link href={USER_ROUTES.wallet}>← Wallet</Link>}
        title={`${entry.amount > 0 ? "+" : "−"}${formatMoney(Math.abs(entry.amount))}`}
        description={entry.title}
      />
      <PageBody>
        <div className="grid items-start gap-10 lg:grid-cols-2">
          <Block title="Details" action={<StatusChip status={entry.status} />}>
            <DetailList items={facts} />
            {entry.note && <p className="mt-4 text-sm text-secondary-text">{entry.note}</p>}
            <div className="mt-6 flex flex-wrap gap-3">
              {source && <Link href={source.href} className={LINE_BUTTON}>{source.label}</Link>}
              <button
                type="button"
                onClick={() => downloadText(`teamup-${entry.id}.txt`, ["TeamUp transaction (demo)", "", entry.title, `Amount: ${signed(entry.amount)}`, `Status: ${entry.status}`, ...facts.map((item) => `${item.label}: ${item.value}`)].join("\n"))}
                className={LINE_BUTTON}
              >
                Download
              </button>
            </div>
          </Block>
          {entry.lines && (
            <Block title="How it adds up">
              <DetailList items={[...entry.lines.map((line) => ({ label: line.label, value: signed(line.value) })), { label: entry.kind === "Refund" ? "Refunded to you" : "Your share", value: formatMoney(entry.amount) }]} />
            </Block>
          )}
        </div>
      </PageBody>
    </>
  );
}
