import { ASSETS } from "@/constants/assets";
import type { Ground, OpeningHours, SlotOverride, TurfBusiness, TurfReview } from "./turf.types";

/** The demo runs on one fixed day so every page shows matching figures. */
export const DEMO_TODAY = "2026-12-25";
export const DEMO_HOUR = 14;
export const PEAK_START_HOUR = 18;

export const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
export const SPORTS = ["Football", "Box Cricket", "Cricket", "Badminton", "Padel", "Tennis"];

export function createOpeningHours(open: number, close: number): OpeningHours[] {
  return WEEKDAYS.map((day) => ({ day, open, close, closed: false }));
}

export const TURF_BUSINESS: TurfBusiness = {
  name: "Greenfield Pro Arena",
  ownerName: "Rohan Mehta",
  email: "owner@greenfield.example",
  phone: "9800000012",
  address: "Sample Street 12, Indiranagar, Bengaluru 560038",
  approval: "Approved",
  submittedOn: "2026-10-02",
  reviewedOn: "2026-10-05",
};

export const GROUNDS: Ground[] = [
  {
    id: "ground-a",
    name: "Ground A",
    description: "Floodlit 7v7 football ground with covered dugouts.",
    address: "Sample Street 12, North Gate",
    area: "Indiranagar",
    city: "Bengaluru",
    pincode: "560038",
    mapsUrl: "https://maps.google.com/?q=Indiranagar+Bengaluru",
    sports: ["Football"],
    photos: [ASSETS.TURFS.GREENFIELD_ARENA, ASSETS.TURFS.VELOCITY_PARK],
    rate: 1400,
    peakRate: 1800,
    hours: createOpeningHours(6, 23),
    approval: "Approved",
    published: true,
    submittedOn: "2026-10-08",
  },
  {
    id: "ground-b",
    name: "Ground B",
    description: "Netted box cricket ground that also suits 5v5 football.",
    address: "Sample Street 12, South Gate",
    area: "Indiranagar",
    city: "Bengaluru",
    pincode: "560038",
    mapsUrl: "https://maps.google.com/?q=Indiranagar+Bengaluru",
    sports: ["Box Cricket", "Football"],
    photos: [ASSETS.TURFS.PITCHSIDE_ROOFTOP],
    rate: 1200,
    peakRate: 1500,
    hours: createOpeningHours(7, 22),
    approval: "Approved",
    published: true,
    submittedOn: "2026-10-08",
  },
  {
    id: "indoor-court",
    name: "Indoor Court",
    description: "Two wooden badminton courts under one roof.",
    address: "Sample Street 14, First Floor",
    area: "Indiranagar",
    city: "Bengaluru",
    pincode: "560038",
    mapsUrl: "https://maps.google.com/?q=Indiranagar+Bengaluru",
    sports: ["Badminton"],
    photos: [ASSETS.TURFS.SMASHHUB_INDOOR],
    rate: 750,
    peakRate: 900,
    hours: createOpeningHours(6, 22),
    approval: "Pending",
    published: false,
    submittedOn: "2026-12-22",
  },
  {
    id: "practice-nets",
    name: "Practice Nets",
    description: "Three cricket practice lanes.",
    address: "Sample Street 16",
    area: "Indiranagar",
    city: "Bengaluru",
    pincode: "560038",
    mapsUrl: "",
    sports: ["Cricket"],
    photos: [ASSETS.TURFS.STRIKEZONE_COURT],
    rate: 600,
    peakRate: 700,
    hours: createOpeningHours(6, 21),
    approval: "Rejected",
    published: false,
    submittedOn: "2026-12-10",
    rejectionReason: "The photo does not show the practice lanes. Add clear photos of all three lanes and a map link.",
  },
];

export const SLOT_OVERRIDES: Record<string, SlotOverride> = {
  "ground-a|2026-12-25|16": { blocked: true, reason: "Turf brushing" },
  "ground-b|2026-12-26|7": { blocked: true, reason: "Net repair" },
  "ground-b|2026-12-26|8": { blocked: true, reason: "Net repair" },
  "ground-a|2026-12-27|6": { price: 1000 },
};

export const TURF_REVIEWS: TurfReview[] = [
  { id: "rv-1", groundId: "ground-a", author: "Arjun P.", rating: 5, comment: "Great lights and the surface plays true. Staff had the ground ready on time.", date: "2026-12-21" },
  { id: "rv-2", groundId: "ground-b", author: "Nisha K.", rating: 4, comment: "Good nets and easy parking. Drinking water was a walk away.", date: "2026-12-18" },
  { id: "rv-3", groundId: "ground-a", author: "Vikram S.", rating: 5, comment: "Our weekly 7v7 is always here. Booking matches what we find at the gate.", date: "2026-12-14" },
  { id: "rv-4", groundId: "ground-b", author: "Farhan A.", rating: 3, comment: "Ground is fine but one floodlight was off for the first half hour.", date: "2026-12-09" },
  { id: "rv-5", groundId: "ground-a", author: "Meera T.", rating: 4, comment: "Clean changing rooms and quick check-in.", date: "2026-11-30" },
];
