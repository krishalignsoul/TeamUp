import type { Metadata } from "next";
import SubscriptionView from "./SubscriptionView";

export const metadata: Metadata = {
  title: "Subscription — TeamUp Turf Owner",
};

export default function TurfSubscriptionPage() {
  return <SubscriptionView />;
}
