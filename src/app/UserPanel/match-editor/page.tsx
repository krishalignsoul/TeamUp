import type { Metadata } from "next";
import { Suspense } from "react";
import MatchEditor from "./MatchEditor";

export const metadata: Metadata = {
  title: "Match Editor — TeamUp",
};

export default function UserMatchEditorPage() {
  return (
    <Suspense>
      <MatchEditor />
    </Suspense>
  );
}
