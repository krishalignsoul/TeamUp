import type { Metadata } from "next";
import Earnings from "./Earnings";

export const metadata: Metadata = {
  title: "Earnings — TeamUp Turf Owner",
};

export default function TurfEarningsPage() {
  return <Earnings />;
}
