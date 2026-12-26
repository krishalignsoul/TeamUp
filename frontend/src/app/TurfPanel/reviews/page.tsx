import type { Metadata } from "next";
import TurfReviews from "./TurfReviews";

export const metadata: Metadata = {
  title: "Reviews — TeamUp Turf Owner",
};

export default function TurfReviewsPage() {
  return <TurfReviews />;
}
