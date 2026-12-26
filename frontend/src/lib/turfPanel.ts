import { COMMISSION_PERCENT, EARLIER_RELEASED_EARNINGS } from "@/content/TurfPanel/business";
import { DEMO_HOUR, DEMO_TODAY, PEAK_START_HOUR, WEEKDAYS } from "@/content/TurfPanel/grounds";
import type {
  Booking,
  EarningRow,
  Entrant,
  Ground,
  OwnerPayment,
  Slot,
  SlotOverride,
  Tournament,
  Withdrawal,
} from "@/content/TurfPanel/turf.types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const EARNINGS_FROM_BALANCE = "Available earnings";

export const formatMoney = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

export function toUtcDate(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export const toDateText = (date: Date) => date.toISOString().slice(0, 10);

export function addDays(date: string, days: number) {
  const next = toUtcDate(date);
  next.setUTCDate(next.getUTCDate() + days);
  return toDateText(next);
}

export function addMonths(date: string, months: number) {
  const next = toUtcDate(date);
  const day = next.getUTCDate();
  next.setUTCMonth(next.getUTCMonth() + months);
  // 31 Jan + 1 month should be the last day of February, not early March.
  if (next.getUTCDate() !== day) next.setUTCDate(0);
  return toDateText(next);
}

export const weekdayOf = (date: string) => WEEKDAYS[(toUtcDate(date).getUTCDay() + 6) % 7];

export function formatDate(date: string) {
  const [year, month, day] = date.split("-");
  return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;
}

export const formatDay = (date: string) => `${weekdayOf(date).slice(0, 3)}, ${formatDate(date)}`;

export function formatHour(hour: number) {
  const value = hour % 24;
  return `${value % 12 || 12}:00 ${value < 12 ? "AM" : "PM"}`;
}

export const formatTime = (startHour: number, hours: number) => `${formatHour(startHour)} – ${formatHour(startHour + hours)}`;

export const hasEnded = (date: string, endHour: number) => date < DEMO_TODAY || (date === DEMO_TODAY && endHour <= DEMO_HOUR);

export const hasStarted = (date: string, startHour: number) => date < DEMO_TODAY || (date === DEMO_TODAY && startHour <= DEMO_HOUR);

export function getBookingStatus(booking: Booking) {
  if (booking.status === "Cancelled") return "Cancelled";
  return hasEnded(booking.date, booking.startHour + booking.hours) ? "Completed" : "Confirmed";
}

export const slotKey = (groundId: string, date: string, hour: number) => `${groundId}|${date}|${hour}`;

export function findBookingAt(bookings: Booking[], groundId: string, date: string, hour: number) {
  return bookings.find(
    (booking) =>
      booking.status === "Confirmed" &&
      booking.groundId === groundId &&
      booking.date === date &&
      hour >= booking.startHour &&
      hour < booking.startHour + booking.hours,
  );
}

export function getDaySlots(ground: Ground, date: string, overrides: Record<string, SlotOverride>, bookings: Booking[]): Slot[] {
  const opening = ground.hours.find((item) => item.day === weekdayOf(date));
  const slots: Slot[] = [];

  for (let hour = 0; hour < 24; hour += 1) {
    const override = overrides[slotKey(ground.id, date, hour)];
    const booking = findBookingAt(bookings, ground.id, date, hour);
    const isOpen = opening !== undefined && !opening.closed && hour >= opening.open && hour < opening.close;
    if (!isOpen && !override?.added && !booking) continue;

    slots.push({
      hour,
      price: override?.price ?? (hour >= PEAK_START_HOUR ? ground.peakRate : ground.rate),
      status: booking ? "Booked" : override?.blocked ? "Blocked" : hasStarted(date, hour) ? "Past" : "Open",
      reason: override?.blocked ? override.reason : undefined,
      bookingId: booking?.id,
    });
  }

  return slots;
}

/** Walk-ins are paid at the turf, so only online bookings and tournament fees pass through TeamUp. */
export function getEarningRows(bookings: Booking[], tournaments: Tournament[], entrants: Entrant[], grounds: Ground[]): EarningRow[] {
  const bookingRows = bookings
    .filter((booking) => booking.channel === "Online")
    .map((booking): EarningRow => {
      const refund = booking.refund?.amount ?? 0;
      return createEarningRow({
        id: booking.id,
        label: booking.customer,
        detail: grounds.find((ground) => ground.id === booking.groundId)?.name ?? "",
        date: booking.date,
        gross: booking.total,
        refund,
        released: hasEnded(booking.date, booking.startHour + booking.hours),
      });
    });

  const tournamentRows = tournaments.flatMap((tournament) => {
    const entries = entrants.filter((entrant) => entrant.tournamentId === tournament.id);
    const paid = entries.filter((entrant) => entrant.payment === "Paid").length;
    const refunded = entries.filter((entrant) => entrant.payment === "Refund started").length;
    if (tournament.entryFee === 0 || paid + refunded === 0) return [];
    return createEarningRow({
      id: tournament.id,
      label: tournament.title,
      detail: `${paid} paid ${paid === 1 ? "entry" : "entries"}`,
      date: tournament.endsOn,
      gross: (paid + refunded) * tournament.entryFee,
      refund: refunded * tournament.entryFee,
      released: tournament.endsOn < DEMO_TODAY,
    });
  });

  return [...bookingRows, ...tournamentRows].sort((a, b) => b.date.localeCompare(a.date));
}

function createEarningRow({ released, ...row }: Omit<EarningRow, "commission" | "net" | "status"> & { released: boolean }): EarningRow {
  const kept = row.gross - row.refund;
  const commission = Math.round((kept * COMMISSION_PERCENT) / 100);
  return { ...row, commission, net: kept - commission, status: released ? "Available" : "On hold" };
}

export function getBalances(rows: EarningRow[], withdrawals: Withdrawal[], payments: OwnerPayment[]) {
  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
  const released = EARLIER_RELEASED_EARNINGS + sum(rows.filter((row) => row.status === "Available").map((row) => row.net));
  const held = sum(rows.filter((row) => row.status === "On hold").map((row) => row.net));
  const reserved = sum(withdrawals.filter((item) => item.status === "Pending").map((item) => item.amount));
  const withdrawn = sum(withdrawals.filter((item) => item.status === "Completed").map((item) => item.amount));
  const spent = sum(
    payments.filter((item) => item.status === "Paid" && item.method === EARNINGS_FROM_BALANCE).map((item) => item.amount),
  );

  return { total: released + held, held, reserved, withdrawn, available: released - reserved - withdrawn - spent };
}

export const isConfirmedEntrant = (entrant: Entrant, entryFee: number) =>
  entrant.approval === "Approved" && (entryFee === 0 || entrant.payment === "Paid");

export const getRequiredPlayers = (capacity: number, percent: number) => Math.ceil((capacity * percent) / 100);

export function downloadText(fileName: string, text: string, type = "text/plain;charset=utf-8;") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}
