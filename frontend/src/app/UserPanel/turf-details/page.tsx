import type { Metadata } from "next";
import { Suspense } from "react";
import TurfDetails from "./TurfDetails";

export const metadata: Metadata = {
  title: "Ground Details — TeamUp",
};

export default function UserTurfDetailsPage() {
  return (
    <Suspense>
      <TurfDetails />
    </Suspense>
  );
}
