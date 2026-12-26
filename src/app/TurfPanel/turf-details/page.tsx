import type { Metadata } from "next";
import TurfDetails from "./TurfDetails";

export const metadata: Metadata = {
  title: "Turf Details — TeamUp Turf Owner",
};

export default function TurfDetailsPage() {
  return <TurfDetails />;
}
