import type { FriendStatus, Invitation, Member, Profile } from "./user.types";

export const ME = "karan";

export const PROFILE: Profile = {
  name: "Karan Joshi",
  username: "karanj",
  email: "karan@player.example",
  mobile: "9800000108",
  birthDate: "1998-04-12",
  gender: "",
  city: "Bengaluru",
  area: "Indiranagar",
  sports: ["Football", "Box Cricket"],
  visibility: "Everyone",
};

export const MEMBERS: Member[] = [
  { id: "vikram", name: "Vikram Singh", username: "vikrams", area: "Indiranagar", sports: ["Football"], visibility: "Everyone" },
  { id: "arjun", name: "Arjun Prasad", username: "arjunp", area: "Whitefield", sports: ["Football", "Cricket"], visibility: "Everyone" },
  { id: "nisha", name: "Nisha Kumar", username: "nishak", area: "HSR Layout", sports: ["Badminton"], visibility: "Everyone" },
  { id: "dev", name: "Dev Shah", username: "devshah", area: "Koramangala", sports: ["Box Cricket", "Football"], visibility: "Everyone" },
  { id: "farhan", name: "Farhan Ali", username: "farhanali", area: "Indiranagar", sports: ["Football"], visibility: "Everyone" },
  { id: "meera", name: "Meera Thomas", username: "meerat", area: "HSR Layout", sports: ["Badminton", "Tennis"], visibility: "Everyone" },
  { id: "pooja", name: "Pooja Rao", username: "poojarao", area: "Indiranagar", sports: ["Box Cricket"], visibility: "Everyone" },
  { id: "imran", name: "Imran Sheikh", username: "imransk", area: "Whitefield", sports: ["Football"], visibility: "Friends" },
  { id: "ritu", name: "Ritu Nair", username: "ritun", area: "Koramangala", sports: ["Badminton"], visibility: "Hidden" },
];

export const FRIENDS: Record<string, FriendStatus> = {
  vikram: "Friends",
  arjun: "Friends",
  dev: "Friends",
  imran: "Friends",
  nisha: "Received",
  farhan: "Sent",
};

export const INVITATIONS: Invitation[] = [
  { id: "IN-31", direction: "Received", memberId: "arjun", kind: "Match", eventId: "match-4", note: "We need three more for Sunday.", sentOn: "2026-12-24", status: "Pending" },
  { id: "IN-30", direction: "Received", memberId: "dev", kind: "Tournament", eventId: "TR-310", note: "Bring your six and join us.", sentOn: "2026-12-23", status: "Pending" },
  { id: "IN-27", direction: "Sent", memberId: "vikram", kind: "Match", eventId: "MT-1", note: "", sentOn: "2026-12-21", status: "Accepted" },
];
