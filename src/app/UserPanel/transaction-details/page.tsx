import type { Metadata } from "next";
import { Suspense } from "react";
import TransactionDetails from "./TransactionDetails";

export const metadata: Metadata = {
  title: "Transaction Details — TeamUp",
};

export default function UserTransactionDetailsPage() {
  return (
    <Suspense>
      <TransactionDetails />
    </Suspense>
  );
}
