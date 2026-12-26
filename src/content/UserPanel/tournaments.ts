import { ASSETS } from "@/constants/assets";
import { TOURNAMENTS } from "@/content/TurfPanel/tournaments";
import type { PlayerTournament, Registration, TournamentQuestion } from "./user.types";

const cup = TOURNAMENTS.filter((item) => item.id === "TR-301").map(
  (item): PlayerTournament => ({ ...item, venueId: "ground-a", confirmedTeams: ["Night Owls FC"], entry: "Register", minimumPlayers: 7, maximumPlayers: 11 }),
);

export const PLAYER_TOURNAMENTS: PlayerTournament[] = [
  ...cup,
  {
    id: "TR-310", title: "Rooftop Sixes", sport: "Box Cricket", description: "One evening of six-a-side cricket with the city around you.", photos: [ASSETS.TURFS.PITCHSIDE_ROOFTOP],
    registrationOpens: "2026-12-10", registrationCloses: "2027-01-12", startsOn: "2027-01-16", endsOn: "2027-01-16", capacity: 8, entryFee: 2400, approvalRequired: true,
    eligibility: "Open to all. At least one player must be 18 or older.", rules: "Six overs a side. Soft ball only.",
    cancellationTerms: "Full refund if the organizer cancels. Teams can withdraw until registration closes.",
    bookingIds: [], status: "Published", venueId: "pitchside-rooftop-turf", confirmedTeams: ["Koramangala Kings", "Terrace XI", "Late Cut CC"], entry: "Register", minimumPlayers: 6, maximumPlayers: 8,
  },
  {
    id: "TR-312", title: "SmashHub Doubles Open", sport: "Badminton", description: "A friendly doubles draw for club players.", photos: [ASSETS.TURFS.SMASHHUB_INDOOR],
    registrationOpens: "2026-12-18", registrationCloses: "2027-01-20", startsOn: "2027-01-23", endsOn: "2027-01-24", capacity: 16, entryFee: 0, approvalRequired: false,
    eligibility: "Pairs of any level.", rules: "Best of three games to 21.",
    cancellationTerms: "Teams can withdraw until registration closes.",
    bookingIds: [], status: "Published", venueId: "smashhub-indoor-complex", confirmedTeams: ["Drop Shot Duo", "Net Gains", "HSR Smashers", "Kumar and Thomas"], entry: "Register", minimumPlayers: 2, maximumPlayers: 3,
  },
  {
    id: "TR-315", title: "Corporate Fives", sport: "Football", description: "5v5 for company teams. The organizer confirms each team in person.", photos: [ASSETS.TURFS.VELOCITY_PARK],
    registrationOpens: "2026-12-20", registrationCloses: "2027-02-01", startsOn: "2027-02-06", endsOn: "2027-02-07", capacity: 12, entryFee: 6000, approvalRequired: true,
    eligibility: "Players must work for the same company.", rules: "5 players and up to 3 substitutes.",
    cancellationTerms: "Agreed with the organizer.",
    bookingIds: [], status: "Published", venueId: "velocity-turf-park", confirmedTeams: [], entry: "Inquiry only", minimumPlayers: 5, maximumPlayers: 8,
  },
];

export const REGISTRATIONS: Registration[] = [
  {
    id: "RG-61", tournamentId: "TR-301", team: "Indiranagar United", contact: "9800000108", submittedOn: "2026-12-16", approval: "Approved", payment: "Paid", status: "Active",
    players: ["Karan Joshi", "Vikram Singh", "Dev Shah", "Imran Sheikh", "Sahil Verma", "Rohit Menon", "Aditya Rao", "Nikhil Das", "Jatin Bose", "Omar Khan"],
    history: [{ text: "Registered", on: "2026-12-16" }, { text: "Approved by the organizer", on: "2026-12-17" }, { text: "Entry fee paid", on: "2026-12-17" }],
  },
];

export const QUESTIONS: TournamentQuestion[] = [
  {
    id: "QA-4", tournamentId: "TR-301",
    messages: [
      { author: "You", text: "Can we change our squad after paying?", sentOn: "2026-12-18" },
      { author: "Organizer", text: "Yes, until registration closes on 5 January.", sentOn: "2026-12-19" },
    ],
  },
];
