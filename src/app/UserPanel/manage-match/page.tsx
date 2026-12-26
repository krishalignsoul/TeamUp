import type { Metadata } from "next";
import { Suspense } from "react";
import ManageMatch from "./ManageMatch";

export const metadata: Metadata = {
  title: "Manage My Match — TeamUp",
};

export default function UserManageMatchPage() {
  return (
    <Suspense>
      <ManageMatch />
    </Suspense>
  );
}
