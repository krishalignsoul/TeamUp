"use client";

import Link from "next/link";
import { useState } from "react";
import { useUserData } from "@/app/UserPanel/layout/UserDataProvider";
import { StageHeader } from "@/components/GroundStage/GroundStage";
import { KEY_BUTTON, PageBody } from "@/components/PlayerUI/PlayerUI";
import { TicketLink } from "@/components/PlayerUI/Ticket";
import { EmptyState, Tabs } from "@/components/PanelUI/PanelUI";
import { USER_ROUTES } from "@/constants/routes";
import { getBookingStatus } from "@/lib/turfPanel";

const TABS = [
  { id: "Confirmed", label: "Upcoming" },
  { id: "Completed", label: "Played" },
  { id: "Cancelled", label: "Cancelled" },
] as const;

export default function MyBookings() {
  const { bookings } = useUserData();
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("Confirmed");
  const count = (id: string) => bookings.filter((item) => getBookingStatus(item) === id).length;
  const direction = tab === "Confirmed" ? 1 : -1;
  const shown = bookings
    .filter((item) => getBookingStatus(item) === tab)
    .sort((a, b) => (a.date.localeCompare(b.date) || a.startHour - b.startHour) * direction);

  return (
    <>
      <StageHeader shot={{ view: "goal", sport: "football", hour: 17 }} title="My bookings" description="Your ticket for every ground you booked.">
        <Link href={USER_ROUTES.turfs} className={KEY_BUTTON}>Book a ground</Link>
      </StageHeader>
      <PageBody>
        <div className="space-y-6">
          <Tabs label="Bookings" active={tab} onChange={setTab} items={TABS.map((item) => ({ id: item.id, label: `${item.label} (${count(item.id)})` }))} />
          {shown.length === 0 ? (
            <EmptyState title="No bookings here" text="Bookings show up as soon as they are paid." />
          ) : (
            <ul className="grid gap-6 md:grid-cols-2">{shown.map((booking) => <TicketLink key={booking.id} booking={booking} />)}</ul>
          )}
        </div>
      </PageBody>
    </>
  );
}
