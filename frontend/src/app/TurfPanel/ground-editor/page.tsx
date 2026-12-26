import type { Metadata } from "next";
import { Suspense } from "react";
import GroundEditor from "./GroundEditor";

export const metadata: Metadata = {
  title: "Ground Editor — TeamUp Turf Owner",
};

export default function TurfGroundEditorPage() {
  return (
    <Suspense>
      <GroundEditor />
    </Suspense>
  );
}
