import type { Match, MatchSpot } from "./user.types";
import { ME } from "./people";

export const matchRules = {
  /** Set by TeamUp Admin. The real number of hours is still to be decided. */
  cutoffHours: 6,
  refundPercent: 80,
  maximumGuests: 4,
  minimumCapacity: 2,
  maximumCapacity: 30,
} as const;

const CHAT = "https://chat.whatsapp.com/teamup-demo";
const open = { hostPlays: true, visibility: "Everyone", whatsappUrl: CHAT, status: "Open" } as const;

export const MATCHES: Match[] = [
  { ...open, id: "MT-1", title: "Friday Night 7v7", sport: "Football", groundId: "ground-a", bookingId: "BK-2120", date: "2026-12-25", startHour: 18, hours: 2, hostId: ME, capacity: 14, fee: 180, description: "Friendly 7v7 under the lights. Bring one light and one dark shirt." },
  { ...open, id: "MT-2", title: "Box Cricket Saturdays", sport: "Box Cricket", groundId: "ground-b", date: "2026-12-26", startHour: 20, hours: 1, hostId: "pooja", capacity: 12, fee: 125, description: "Six a side with a soft ball. Bats are shared." },
  { ...open, id: "match-2", title: "Weekend Box Cricket Showdown", sport: "Box Cricket", groundId: "pitchside-rooftop-turf", date: "2026-12-26", startHour: 6, hours: 2, hostId: "dev", capacity: 16, fee: 150, description: "Early start, eight a side. We pick teams at the ground." },
  { ...open, id: "match-6", title: "Morning Doubles Badminton", sport: "Badminton", groundId: "smashhub-indoor-complex", date: "2026-12-26", startHour: 7, hours: 1, hostId: "meera", capacity: 4, fee: 190, description: "Doubles for regular players. Shuttles are included." },
  { ...open, id: "match-4", title: "Sunday Morning 5v5", sport: "Football", groundId: "velocity-turf-park", date: "2026-12-27", startHour: 7, hours: 1, hostId: "arjun", capacity: 10, fee: 130, description: "Quick 5v5 before breakfast. All levels are welcome." },
  { ...open, id: "match-3", title: "Mixed Doubles Rally", sport: "Badminton", groundId: "smashhub-indoor-complex", date: "2026-12-28", startHour: 20, hours: 1, hostId: "nisha", capacity: 4, fee: 190, description: "Mixed doubles, best of three." },
  { ...open, id: "MT-0", title: "Sunday Seven", sport: "Football", groundId: "ground-a", bookingId: "BK-2090", date: "2026-12-13", startHour: 19, hours: 1, hostId: ME, capacity: 14, fee: 150, description: "Weekly 7v7." },
];

const paid = { isGuest: false, approval: "Approved", payment: "Paid", status: "Active", requestedOn: "2026-12-22" } as const;

const fillMatch = (matchId: string, names: [string, string][], more: Partial<MatchSpot> = {}) =>
  names.map(([memberId, name], idx): MatchSpot => ({ ...paid, id: `${matchId}-S${idx + 1}`, matchId, memberId, name, ...more }));

export const MATCH_SPOTS: MatchSpot[] = [
  ...fillMatch("MT-1", [
    [ME, "Karan Joshi"], ["vikram", "Vikram Singh"], ["arjun", "Arjun Prasad"], ["dev", "Dev Shah"], ["imran", "Imran Sheikh"], ["m-1", "Sahil Verma"],
    ["m-2", "Rohit Menon"], ["m-3", "Aditya Rao"], ["m-4", "Nikhil Das"], ["m-5", "Jatin Bose"], ["m-6", "Omar Khan"],
  ]),
  { ...paid, id: "MT-1-G1", matchId: "MT-1", memberId: "vikram", name: "Ravi (guest)", isGuest: true, contact: "9800000121" },
  { ...paid, id: "MT-1-R1", matchId: "MT-1", memberId: "farhan", name: "Farhan Ali", approval: "Pending", payment: "Not due", requestedOn: "2026-12-24" },
  { ...paid, id: "MT-1-R2", matchId: "MT-1", memberId: "farhan", name: "Bilal", isGuest: true, contact: "9800000122", approval: "Pending", payment: "Not due", requestedOn: "2026-12-24" },
  { ...paid, id: "MT-1-R3", matchId: "MT-1", memberId: "m-7", name: "Tarun Iyer", approval: "Pending", payment: "Not due", requestedOn: "2026-12-25" },
  ...fillMatch("MT-2", [["pooja", "Pooja Rao"], ["m-1", "Sahil Verma"], ["m-8", "Leena Paul"], ["m-9", "Yash Gupta"], ["m-3", "Aditya Rao"]]),
  { ...paid, id: "MT-2-K1", matchId: "MT-2", memberId: ME, name: "Karan Joshi", payment: "Due", requestedOn: "2026-12-23" },
  { ...paid, id: "MT-2-K2", matchId: "MT-2", memberId: ME, name: "Neel", isGuest: true, contact: "9800000123", payment: "Due", requestedOn: "2026-12-23" },
  ...fillMatch("match-2", [["dev", "Dev Shah"], ["m-1", "Sahil Verma"], ["m-2", "Rohit Menon"], ["m-4", "Nikhil Das"], ["m-5", "Jatin Bose"], ["m-6", "Omar Khan"], ["m-8", "Leena Paul"], ["m-9", "Yash Gupta"], ["m-10", "Gaurav Sen"], ["m-11", "Ishaan Roy"]]),
  ...fillMatch("match-6", [["meera", "Meera Thomas"], ["m-8", "Leena Paul"]]),
  ...fillMatch("match-4", [["arjun", "Arjun Prasad"], ["vikram", "Vikram Singh"], ["m-2", "Rohit Menon"], ["m-3", "Aditya Rao"], ["m-6", "Omar Khan"], ["m-10", "Gaurav Sen"], ["m-11", "Ishaan Roy"]]),
  ...fillMatch("match-3", [["nisha", "Nisha Kumar"], ["meera", "Meera Thomas"], ["m-9", "Yash Gupta"], ["m-12", "Tara Pillai"]]),
  ...fillMatch("MT-0", [[ME, "Karan Joshi"], ["vikram", "Vikram Singh"], ["arjun", "Arjun Prasad"], ["dev", "Dev Shah"], ["m-1", "Sahil Verma"], ["m-2", "Rohit Menon"], ["m-3", "Aditya Rao"], ["m-4", "Nikhil Das"], ["m-5", "Jatin Bose"], ["m-6", "Omar Khan"], ["m-10", "Gaurav Sen"], ["m-11", "Ishaan Roy"]], { requestedOn: "2026-12-10" }),
];

/** Matches this player marked as Interested. It is only a bookmark and does not hold a place. */
export const INTERESTED = ["match-4"];
