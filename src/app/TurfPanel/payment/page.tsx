import type { Metadata } from "next";
import { Suspense } from "react";
import PaymentView from "./PaymentView";

export const metadata: Metadata = {
  title: "Payment — TeamUp Turf Owner",
};

export default function TurfPaymentPage() {
  return (
    <Suspense>
      <PaymentView />
    </Suspense>
  );
}
