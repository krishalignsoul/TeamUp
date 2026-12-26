"use client";

import Link from "next/link";
import { useState } from "react";
import { useUserData } from "@/app/UserPanel/layout/UserDataProvider";
import { StageHeader } from "@/components/GroundStage/GroundStage";
import FixtureRow from "@/components/PlayerUI/FixtureRow";
import { CHALK_BUTTON, LINE_BUTTON, PageBody, Rows } from "@/components/PlayerUI/PlayerUI";
import { EmptyState, Field, INPUT_CLASS, Tabs } from "@/components/PanelUI/PanelUI";
import { USER_ROUTES } from "@/constants/routes";
import { getAreas, getCategoryId } from "@/lib/sports";
import { hasStarted } from "@/lib/turfPanel";
import { getMatchSpots } from "@/lib/userPanel";

export default function Matches() {
  const { me, matches, spots, venues, friends, interested } = useUserData();
  const [sport, setSport] = useState("");
  const [area, setArea] = useState("");
  const [show, setShow] = useState<"all" | "open" | "saved">("all");

  const visible = matches
    .filter((match) => match.status === "Open" && match.hostId !== me && !hasStarted(match.date, match.startHour))
    .filter((match) => match.visibility === "Everyone" || (match.visibility === "Friends" && friends[match.hostId] === "Friends"))
    .sort((a, b) => a.date.localeCompare(b.date) || a.startHour - b.startHour);
  const shown = visible.filter(
    (match) =>
      (!sport || match.sport === sport) &&
      (!area || venues.find((venue) => venue.id === match.groundId)?.area === area) &&
      (show !== "open" || getMatchSpots(match, spots).open > 0) &&
      (show !== "saved" || interested.includes(match.id)),
  );

  return (
    <>
      <StageHeader shot={{ view: "goal", sport: sport ? getCategoryId(sport) : "football", hour: 19 }} title="Join a match" description="Find a game that needs players.">
        <Link href={USER_ROUTES.host} className={CHALK_BUTTON}>Host your own</Link>
      </StageHeader>
      <PageBody>
        <div className="space-y-6">
          <div className="flex flex-wrap items-end gap-4">
            <Tabs
              label="Matches to show"
              active={show}
              onChange={setShow}
              items={[{ id: "all", label: "All" }, { id: "open", label: "With places left" }, { id: "saved", label: `Interested (${visible.filter((match) => interested.includes(match.id)).length})` }]}
            />
            <Field label="Sport" htmlFor="match-sport" className="w-44">
              <select id="match-sport" value={sport} onChange={(event) => setSport(event.target.value)} className={INPUT_CLASS}>
                <option value="">Any sport</option>
                {[...new Set(visible.map((match) => match.sport))].sort().map((item) => <option key={item}>{item}</option>)}
              </select>
            </Field>
            <Field label="Area" htmlFor="match-area" className="w-44">
              <select id="match-area" value={area} onChange={(event) => setArea(event.target.value)} className={INPUT_CLASS}>
                <option value="">All areas</option>
                {getAreas(venues).map((item) => <option key={item}>{item}</option>)}
              </select>
            </Field>
          </div>
          {shown.length === 0 ? (
            <EmptyState title="No matches here" text="Change the filters, or host a match of your own.">
              <button type="button" onClick={() => { setSport(""); setArea(""); setShow("all"); }} className={LINE_BUTTON}>Show all matches</button>
            </EmptyState>
          ) : (
            <Rows label="Matches">{shown.map((match) => <FixtureRow key={match.id} match={match} />)}</Rows>
          )}
        </div>
      </PageBody>
    </>
  );
}
