"use client";

import Link from "next/link";
import { PageHeader, Panel, SECONDARY_BUTTON, StatCard, StatusChip, TEXT_LINK } from "@/components/PanelUI/PanelUI";
import { TURF_ROUTES } from "@/constants/routes";
import { DEMO_TODAY } from "@/content/TurfPanel/grounds";
import { addDays, formatDay, formatMoney, formatTime, getBookingStatus, getDaySlots, weekdayOf } from "@/lib/turfPanel";
import { useTurfData } from "@/app/TurfPanel/layout/TurfDataProvider";

export default function TurfDashboard() {
  const { bookings, grounds, slotOverrides, entrants, tournaments, inquiries, fees, balances } = useTurfData();

  const todayBookings = bookings.filter((item) => item.date === DEMO_TODAY && item.status === "Confirmed");
  const upcoming = bookings
    .filter((item) => getBookingStatus(item) === "Confirmed")
    .sort((a, b) => a.date.localeCompare(b.date) || a.startHour - b.startHour)
    .slice(0, 6);
  const pendingGrounds = grounds.filter((item) => item.approval === "Pending");
  const rejectedGrounds = grounds.filter((item) => item.approval === "Rejected");

  const occupancy = grounds
    .filter((ground) => ground.published)
    .map((ground) => {
      const slots = getDaySlots(ground, DEMO_TODAY, slotOverrides, bookings).filter((slot) => slot.status !== "Blocked");
      const booked = slots.filter((slot) => slot.status === "Booked").length;
      return { id: ground.id, name: ground.name, booked, total: slots.length };
    });
  const bookedSlots = occupancy.reduce((total, item) => total + item.booked, 0);
  const totalSlots = occupancy.reduce((total, item) => total + item.total, 0);

  const revenue = Array.from({ length: 7 }, (_, index) => {
    const date = addDays(DEMO_TODAY, index - 6);
    const amount = bookings
      .filter((item) => item.date === date)
      .reduce((total, item) => total + item.total - (item.refund?.amount ?? 0), 0);
    return { date, amount };
  });
  const weekRevenue = revenue.reduce((total, item) => total + item.amount, 0);
  const highest = Math.max(...revenue.map((item) => item.amount), 1);

  const publishedIds = tournaments.filter((item) => item.status === "Published").map((item) => item.id);
  const tasks = [
    ...rejectedGrounds.map((ground) => ({
      id: ground.id,
      text: `${ground.name} was rejected. Fix it and submit again.`,
      link: "Open ground",
      href: `${TURF_ROUTES.groundEditor}?id=${ground.id}`,
    })),
    ...publishedIds.flatMap((id) => {
      const waiting = entrants.filter((item) => item.tournamentId === id && item.approval === "Pending").length;
      const unanswered = inquiries.filter((item) => item.tournamentId === id && item.messages.at(-1)?.author !== "You").length;
      const title = tournaments.find((item) => item.id === id)?.title;
      const href = `${TURF_ROUTES.manageTournament}?id=${id}`;
      return [
        ...(waiting ? [{ id: `${id}-entries`, text: `${waiting} ${waiting === 1 ? "entry is" : "entries are"} waiting for approval in ${title}.`, link: "Review entries", href }] : []),
        ...(unanswered ? [{ id: `${id}-inquiries`, text: `${unanswered} ${unanswered === 1 ? "question needs" : "questions need"} a reply in ${title}.`, link: "Reply", href: `${href}&tab=inquiries` }] : []),
      ];
    }),
    ...fees
      .filter((fee) => !fee.paidOn)
      .map((fee) => ({
        id: fee.id,
        text: `Platform fee of ${formatMoney(fee.amount)} is due on ${formatDay(fee.dueOn)}.`,
        link: "Pay fee",
        href: `${TURF_ROUTES.payment}?type=fee&id=${fee.id}`,
      })),
  ];

  return (
    <div className="space-y-4">
      <PageHeader title="Dashboard" description={`Bookings, occupancy and earnings for ${formatDay(DEMO_TODAY)}.`}>
        <Link href={TURF_ROUTES.timeSlots} className={SECONDARY_BUTTON}>Open time slots</Link>
        <Link href={TURF_ROUTES.bookings} className={SECONDARY_BUTTON}>All bookings</Link>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Bookings today" value={String(todayBookings.length)} note={`${todayBookings.filter((item) => getBookingStatus(item) === "Confirmed").length} still to play`} />
        <StatCard label="Occupancy today" value={`${totalSlots ? Math.round((bookedSlots / totalSlots) * 100) : 0}%`} note={`${bookedSlots} of ${totalSlots} slots booked`} />
        <StatCard label="Available to withdraw" value={formatMoney(balances.available)} note={`${formatMoney(balances.held)} still on hold`} />
        <StatCard label="Grounds awaiting approval" value={String(pendingGrounds.length)} note={pendingGrounds.map((item) => item.name).join(", ") || "Nothing with Admin right now"} />
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        <Panel title="Booking revenue" note={`Last 7 days, after refunds. Total ${formatMoney(weekRevenue)}.`} className="xl:col-span-7">
          <ol aria-label="Booking revenue by day" className="flex h-52 items-end gap-2 border-b border-border sm:gap-4">
            {revenue.map((item) => (
              <li key={item.date} title={`${formatDay(item.date)}: ${formatMoney(item.amount)}`} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
                <span className="text-[11px] font-medium text-heading">{item.amount ? formatMoney(item.amount) : "₹0"}</span>
                <span
                  className="w-full max-w-10 rounded-t bg-bright-emerald"
                  style={{ height: `${(item.amount / highest) * 76}%` }}
                />
              </li>
            ))}
          </ol>
          <div aria-hidden="true" className="mt-2 flex gap-2 sm:gap-4">
            {revenue.map((item) => (
              <span key={item.date} className="min-w-0 flex-1 text-center text-[11px] text-secondary-text">
                {weekdayOf(item.date).slice(0, 3)}
              </span>
            ))}
          </div>
        </Panel>

        <Panel title="Needs your attention" className="xl:col-span-5">
          {tasks.length === 0 ? (
            <p className="text-sm text-secondary-text">Nothing is waiting for you.</p>
          ) : (
            <ul className="divide-y divide-border">
              {tasks.map((task) => (
                <li key={task.id} className="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                  <p className="text-sm text-body-text">{task.text}</p>
                  <Link href={task.href} className={`${TEXT_LINK} shrink-0 py-0.5`}>{task.link}</Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <div className="grid gap-4 xl:grid-cols-12">
        <Panel title="Upcoming bookings" className="xl:col-span-7">
          <ul className="divide-y divide-border">
            {upcoming.map((booking) => (
              <li key={booking.id}>
                <Link
                  href={`${TURF_ROUTES.bookingDetails}?id=${booking.id}`}
                  className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg py-3 hover:text-heading"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-heading">{booking.customer}</span>
                    <span className="block text-xs text-secondary-text">
                      {grounds.find((item) => item.id === booking.groundId)?.name}, {formatDay(booking.date)}, {formatTime(booking.startHour, booking.hours)}
                    </span>
                  </span>
                  <StatusChip status={booking.purpose} />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Occupancy by ground" note="Today, without blocked slots" className="xl:col-span-5">
          <ul className="space-y-4">
            {occupancy.map((item) => (
              <li key={item.id}>
                <div className="flex justify-between gap-3 text-sm">
                  <span className="font-medium text-heading">{item.name}</span>
                  <span className="text-secondary-text">{item.booked} of {item.total} slots</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-background">
                  <div className="h-full rounded-full bg-bright-emerald" style={{ width: `${item.total ? (item.booked / item.total) * 100 : 0}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
