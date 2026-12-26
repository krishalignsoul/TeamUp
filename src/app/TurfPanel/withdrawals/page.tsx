import type { Metadata } from "next";
import Withdrawals from "./Withdrawals";

export const metadata: Metadata = {
  title: "Withdrawals — TeamUp Turf Owner",
};

export default function TurfWithdrawalsPage() {
  return <Withdrawals />;
}
