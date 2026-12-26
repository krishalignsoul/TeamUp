import type { Metadata } from "next";
import { Suspense } from "react";
import Invitations from "./Invitations";

export const metadata: Metadata = {
  title: "Invitations — TeamUp",
};

export default function UserInvitationsPage() {
  return (
    <Suspense>
      <Invitations />
    </Suspense>
  );
}
