import type { Metadata } from "next";
import TimeSlots from "./TimeSlots";

export const metadata: Metadata = {
  title: "Time Slots — TeamUp Turf Owner",
};

export default function TurfTimeSlotsPage() {
  return <TimeSlots />;
}
