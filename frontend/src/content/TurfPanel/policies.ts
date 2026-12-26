import type { PolicyVersion } from "./turf.types";

export const policyContent = {
  adminRule:
    "TeamUp sets the player withdrawal rule for matches: 80% back before the cutoff, 0% from the cutoff until the match starts. You cannot change it here.",
  ownerCancelRule: "If you cancel a booking yourself, the customer always gets a full refund.",
  versionRule: "New bookings use the latest approved version. Older bookings keep the version they were made with.",
  roundingNote: "Rounding up is a placeholder. The final rounding rule and when attendance is checked are still to be decided.",
} as const;

export const POLICY_VERSIONS: PolicyVersion[] = [
  {
    id: "pv-a-2",
    groundId: "ground-a",
    version: 2,
    status: "Approved",
    submittedOn: "2026-11-18",
    cancellationRules: [
      { hoursBefore: 24, refundPercent: 100 },
      { hoursBefore: 6, refundPercent: 50 },
      { hoursBefore: 0, refundPercent: 0 },
    ],
    minimumAttendance: 60,
    attendanceRefund: 40,
    terms: "Wear turf shoes or flat soles. No food on the playing surface. Leave the ground when your slot ends.",
  },
  {
    id: "pv-a-1",
    groundId: "ground-a",
    version: 1,
    status: "Replaced",
    submittedOn: "2026-10-08",
    cancellationRules: [
      { hoursBefore: 24, refundPercent: 80 },
      { hoursBefore: 6, refundPercent: 40 },
      { hoursBefore: 0, refundPercent: 0 },
    ],
    minimumAttendance: 50,
    attendanceRefund: 30,
    terms: "Wear turf shoes or flat soles. Leave the ground when your slot ends.",
  },
  {
    id: "pv-b-2",
    groundId: "ground-b",
    version: 2,
    status: "Rejected",
    submittedOn: "2026-12-12",
    cancellationRules: [
      { hoursBefore: 48, refundPercent: 50 },
      { hoursBefore: 12, refundPercent: 10 },
      { hoursBefore: 0, refundPercent: 0 },
    ],
    minimumAttendance: 80,
    attendanceRefund: 10,
    terms: "Rubber-soled shoes only. Bats must have protective tape.",
    rejectionReason: "The attendance refund is too low for an 80% minimum. Lower the minimum or raise the refund.",
  },
  {
    id: "pv-b-1",
    groundId: "ground-b",
    version: 1,
    status: "Approved",
    submittedOn: "2026-10-08",
    cancellationRules: [
      { hoursBefore: 24, refundPercent: 100 },
      { hoursBefore: 6, refundPercent: 50 },
      { hoursBefore: 0, refundPercent: 0 },
    ],
    minimumAttendance: 50,
    attendanceRefund: 30,
    terms: "Rubber-soled shoes only. Please report damaged nets to the staff.",
  },
];
