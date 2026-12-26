import type { Metadata } from "next";
import Bookings from "./Bookings";

export const metadata: Metadata = {
  title: "Bookings — TeamUp Turf Owner",
};

export default function TurfBookingsPage() {
  return <Bookings />;
}
