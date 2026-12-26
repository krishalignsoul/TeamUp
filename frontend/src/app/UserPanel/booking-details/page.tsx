import type { Metadata } from "next";
import { Suspense } from "react";
import BookingDetails from "./BookingDetails";

export const metadata: Metadata = {
  title: "Booking Details — TeamUp",
};

export default function UserBookingDetailsPage() {
  return (
    <Suspense>
      <BookingDetails />
    </Suspense>
  );
}
