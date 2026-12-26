import type { Metadata } from "next";
import Offers from "./Offers";

export const metadata: Metadata = {
  title: "Offers — TeamUp Turf Owner",
};

export default function TurfOffersPage() {
  return <Offers />;
}
