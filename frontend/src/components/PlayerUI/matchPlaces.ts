import type { StagePlace } from "@/components/GroundStage/GroundStage";
import type { Match, MatchSpot } from "@/content/UserPanel/user.types";
import { getInitials, getMatchSpots } from "@/lib/userPanel";

export const OPEN_PLACE = "open-";

/** Puts every place of a match on the pitch: who has one, who is about to, and which are still open. */
export function getStagePlaces(match: Match, spots: MatchSpot[], me: string, more: { chosen?: string[]; showWaiting?: boolean } = {}): StagePlace[] {
  const { confirmed, unpaid, waiting } = getMatchSpots(match, spots);
  const places: StagePlace[] = [
    ...[...confirmed, ...unpaid].map((spot): StagePlace => ({
      id: spot.id,
      label: getInitials(spot.name),
      name: spot.isGuest ? `${spot.name.replace(" (guest)", "")}, guest` : spot.name,
      state: spot.isGuest ? "guest" : spot.memberId === me ? "you" : "taken",
    })),
    ...(more.showWaiting ? waiting : waiting.filter((spot) => spot.memberId === me)).map((spot): StagePlace => ({ id: spot.id, label: getInitials(spot.name), name: `${spot.name}, waiting`, state: "waiting" })),
    ...(more.chosen ?? []).map((name, idx): StagePlace => ({ id: `chosen-${idx}`, label: getInitials(name) || "+1", name: name || "Your guest", state: "chosen" })),
  ].slice(0, match.capacity);
  const taken = places.length;
  return [...places, ...Array.from({ length: match.capacity - taken }, (_, idx): StagePlace => ({ id: `${OPEN_PLACE}${taken + idx}`, label: "", name: "Open place", state: "open" }))];
}
