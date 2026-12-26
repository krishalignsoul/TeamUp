"use client";

import { useId, useState } from "react";
import { Field, INPUT_CLASS, Notice } from "@/components/PanelUI/PanelUI";
import type { PlayerTournament } from "@/content/UserPanel/user.types";
import { PHONE_REGEX } from "@/lib/utils";
import { KEY_BUTTON, LINE_BUTTON } from "./PlayerUI";

export interface Squad {
  team: string;
  players: string[];
  contact: string;
}

interface SquadFormProps {
  tournament: PlayerTournament;
  start: Squad;
  submitLabel: string;
  onSubmit: (squad: Squad) => void;
}

/** The team sheet: used to enter a tournament and to change the squad later. */
export default function SquadForm({ tournament, start, submitLabel, onSubmit }: SquadFormProps) {
  const { minimumPlayers, maximumPlayers, confirmedTeams } = tournament;
  const [squad, setSquad] = useState<Squad>({ ...start, players: [...start.players, ...Array<string>(Math.max(minimumPlayers - start.players.length, 0)).fill("")] });
  const [error, setError] = useState("");
  const id = useId();

  const update = (change: Partial<Squad>) => {
    setSquad((prev) => ({ ...prev, ...change }));
    setError("");
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const team = squad.team.trim();
    const players = squad.players.map((name) => name.trim()).filter(Boolean);
    if (!team) return setError("Enter a team name.");
    if (confirmedTeams.some((name) => name.toLowerCase() === team.toLowerCase())) return setError("Another team already uses this name.");
    if (players.length < minimumPlayers) return setError(`Name at least ${minimumPlayers} players.`);
    if (new Set(players.map((name) => name.toLowerCase())).size < players.length) return setError("The same player is listed twice.");
    if (!PHONE_REGEX.test(squad.contact.trim())) return setError("Enter a valid mobile number.");
    onSubmit({ team, players, contact: squad.contact.trim() });
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Team name" htmlFor={`${id}-team`}>
          <input id={`${id}-team`} value={squad.team} maxLength={40} onChange={(event) => update({ team: event.target.value })} className={INPUT_CLASS} />
        </Field>
        <Field label="Captain's mobile" htmlFor={`${id}-contact`}>
          <input id={`${id}-contact`} type="tel" value={squad.contact} onChange={(event) => update({ contact: event.target.value })} className={INPUT_CLASS} />
        </Field>
      </div>
      <fieldset>
        <legend className="text-sm font-semibold text-heading">Players ({minimumPlayers} to {maximumPlayers})</legend>
        <ol className="mt-2 grid gap-2 sm:grid-cols-2">
          {squad.players.map((name, idx) => (
            <li key={idx} className="flex items-center gap-2">
              <span aria-hidden="true" className="w-6 shrink-0 text-right text-sm font-bold text-secondary-text tabular-nums">{idx + 1}</span>
              <input
                aria-label={`Player ${idx + 1}`}
                value={name}
                onChange={(event) => update({ players: squad.players.map((item, position) => (position === idx ? event.target.value : item)) })}
                className={INPUT_CLASS}
              />
              {squad.players.length > minimumPlayers && (
                <button type="button" aria-label={`Remove player ${idx + 1}`} onClick={() => update({ players: squad.players.filter((_, position) => position !== idx) })} className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg text-secondary-text hover:text-heading">
                  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4"><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
              )}
            </li>
          ))}
        </ol>
      </fieldset>
      {error && <div role="alert"><Notice tone="error">{error}</Notice></div>}
      <div className="flex flex-wrap gap-3">
        <button type="submit" className={KEY_BUTTON}>{submitLabel}</button>
        {squad.players.length < maximumPlayers && <button type="button" onClick={() => update({ players: [...squad.players, ""] })} className={LINE_BUTTON}>Add a player</button>}
      </div>
    </form>
  );
}
