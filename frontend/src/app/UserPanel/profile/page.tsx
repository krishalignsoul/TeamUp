import type { Metadata } from "next";
import { Suspense } from "react";
import Profile from "./Profile";

export const metadata: Metadata = {
  title: "Profile and Support — TeamUp",
};

export default function UserProfilePage() {
  return (
    <Suspense>
      <Profile />
    </Suspense>
  );
}
