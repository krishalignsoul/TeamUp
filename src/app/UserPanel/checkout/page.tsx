import type { Metadata } from "next";
import { Suspense } from "react";
import Checkout from "./Checkout";

export const metadata: Metadata = {
  title: "Checkout — TeamUp",
};

export default function UserCheckoutPage() {
  return (
    <Suspense>
      <Checkout />
    </Suspense>
  );
}
