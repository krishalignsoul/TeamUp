import type { Metadata } from "next";
import MyBookings from "./MyBookings";

export const metadata: Metadata = {
  title: "My Bookings — TeamUp",
};

export default function UserMyBookingsPage() {
  return <MyBookings />;
}
