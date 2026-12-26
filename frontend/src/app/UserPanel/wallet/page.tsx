import type { Metadata } from "next";
import Wallet from "./Wallet";

export const metadata: Metadata = {
  title: "Wallet — TeamUp",
};

export default function UserWalletPage() {
  return <Wallet />;
}
