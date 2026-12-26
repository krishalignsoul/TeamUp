import type { Metadata } from "next";
import { Suspense } from "react";
import JoinMatch from "./JoinMatch";

export const metadata: Metadata = {
  title: "Request to Join — TeamUp",
};

export default function UserJoinMatchPage() {
  return (
    <Suspense>
      <JoinMatch />
    </Suspense>
  );
}
