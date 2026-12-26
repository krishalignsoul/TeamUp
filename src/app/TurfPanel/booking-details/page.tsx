import type { Metadata } from "next";
import { Suspense } from "react";
import BookingDetails from "./BookingDetails";

export const metadata: Metadata = {
  title: "Booking Details — TeamUp Turf Owner",
};

export default function TurfBookingDetailsPage() {
  return (
    <Suspense>
      <BookingDetails />
    </Suspense>
  );
}
