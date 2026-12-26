"use client";

import { useState } from "react";
import { useUserData } from "@/app/UserPanel/layout/UserDataProvider";
import { StageHeader } from "@/components/GroundStage/GroundStage";
import { Block, KEY_BUTTON, PageBody } from "@/components/PlayerUI/PlayerUI";
import { Field, INPUT_CLASS, Tabs } from "@/components/PanelUI/PanelUI";
import { DEMO_TODAY } from "@/content/TurfPanel/grounds";
import { MEMBERS } from "@/content/UserPanel/people";
import type { Profile as ProfileData } from "@/content/UserPanel/user.types";
import { getCategoryId } from "@/lib/sports";
import { EMAIL_REGEX, PHONE_REGEX } from "@/lib/utils";
import PlayerSupport from "./PlayerSupport";

const TABS = [{ id: "details", label: "Personal details" }, { id: "security", label: "Security" }, { id: "support", label: "Support" }] as const;
const SPORTS = ["Football", "Box Cricket", "Cricket", "Badminton", "Tennis", "Basketball", "Volleyball"];
const GENDERS = ["Woman", "Man", "Non-binary", "Prefer not to say"];
const MINIMUM_PASSWORD = 8;

export default function Profile() {
  const { profile } = useUserData();
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("details");

  return (
    <>
      <StageHeader shot={{ view: "stand", sport: getCategoryId(profile.sports[0] ?? "Football"), hour: 16.5 }} title={profile.name} description={<>@{profile.username}, {profile.area}<br />Your first sport sets the ground behind you.</>} />
      <PageBody>
        <Tabs label="Account" active={tab} onChange={setTab} items={TABS.map((item) => ({ ...item }))} />
        {tab === "details" && <Details />}
        {tab === "security" && <Security />}
        {tab === "support" && <PlayerSupport />}
      </PageBody>
    </>
  );
}

function Details() {
  const { profile, setProfile, notify } = useUserData();
  const [form, setForm] = useState(profile);
  const [errors, setErrors] = useState<Partial<Record<keyof ProfileData, string>>>({});

  const update = <K extends keyof ProfileData>(key: K, value: ProfileData[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const username = form.username.trim().toLowerCase();
    const next: typeof errors = {};
    if (!form.name.trim()) next.name = "Enter your name.";
    if (!/^[a-z0-9._]{3,20}$/.test(username)) next.username = "Use 3 to 20 letters, numbers, dots or underscores.";
    else if (MEMBERS.some((member) => member.username === username)) next.username = "This username is taken.";
    if (!EMAIL_REGEX.test(form.email.trim())) next.email = "Enter a valid email address.";
    if (!PHONE_REGEX.test(form.mobile.trim())) next.mobile = "Enter a valid mobile number.";
    if (form.birthDate >= DEMO_TODAY) next.birthDate = "Choose a date in the past.";
    if (!form.area.trim()) next.area = "Enter your area.";
    if (form.sports.length === 0) next.sports = "Choose at least one sport.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setProfile({ ...form, name: form.name.trim(), username, email: form.email.trim(), mobile: form.mobile.trim(), city: form.city.trim(), area: form.area.trim() });
    notify("Your details are saved.");
  };

  const text = (key: "name" | "username" | "email" | "mobile" | "birthDate" | "city" | "area", label: string, type = "text", autoComplete?: string) => (
    <Field label={label} htmlFor={`profile-${key}`} error={errors[key]}>
      <input id={`profile-${key}`} type={type} autoComplete={autoComplete} value={form[key]} aria-invalid={Boolean(errors[key])} onChange={(event) => update(key, event.target.value)} className={INPUT_CLASS} />
    </Field>
  );

  return (
    <form onSubmit={handleSubmit} noValidate className="max-w-3xl space-y-10">
      <Block title="About you">
        <div className="grid gap-5 sm:grid-cols-2">
          {text("name", "Full name", "text", "name")}
          {text("username", "Username", "text", "username")}
          {text("email", "Email", "email", "email")}
          {text("mobile", "Mobile number", "tel", "tel")}
          {text("birthDate", "Date of birth", "date", "bday")}
          <Field label="Gender (optional)" htmlFor="profile-gender">
            <select id="profile-gender" value={form.gender} onChange={(event) => update("gender", event.target.value)} className={INPUT_CLASS}>
              <option value="">Not set</option>
              {GENDERS.map((item) => <option key={item}>{item}</option>)}
            </select>
          </Field>
        </div>
      </Block>
      <Block title="How you play">
        <div className="grid gap-5 sm:grid-cols-2">
          {text("area", "Area")}
          {text("city", "City")}
          <fieldset className="sm:col-span-2">
            <legend className="text-xs font-semibold text-secondary-text">Your sports</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {SPORTS.map((sport) => (
                <label key={sport} className="cursor-pointer rounded-lg border-[1.5px] border-border bg-card px-3.5 py-2 text-sm font-semibold text-heading has-checked:border-[#65a30d] has-checked:bg-[#a3e635] has-checked:text-[#0b1f14] has-focus-visible:outline-3 has-focus-visible:outline-[#65a30d]">
                  <input type="checkbox" className="sr-only" checked={form.sports.includes(sport)} onChange={() => update("sports", form.sports.includes(sport) ? form.sports.filter((item) => item !== sport) : [...form.sports, sport])} />
                  {sport}
                </label>
              ))}
            </div>
            {errors.sports && <p role="alert" className="mt-1 text-xs font-medium text-(--danger)">{errors.sports}</p>}
          </fieldset>
          <Field label="Who can find your profile" htmlFor="profile-visibility" hint={form.visibility === "Hidden" ? "Nobody can find you in search." : form.visibility === "Friends" ? "Only your friends see you." : "Any player can find you and send a request."}>
            <select id="profile-visibility" value={form.visibility} onChange={(event) => update("visibility", event.target.value as ProfileData["visibility"])} className={INPUT_CLASS}>
              {["Everyone", "Friends", "Hidden"].map((item) => <option key={item}>{item}</option>)}
            </select>
          </Field>
        </div>
      </Block>
      <button type="submit" className={KEY_BUTTON}>Save details</button>
    </form>
  );
}

function Security() {
  const { notify } = useUserData();
  const [form, setForm] = useState({ current: "", next: "", again: "" });
  const [errors, setErrors] = useState<Partial<typeof form>>({});

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found: typeof errors = {};
    if (!form.current) found.current = "Enter your current password.";
    if (form.next.length < MINIMUM_PASSWORD) found.next = `Use at least ${MINIMUM_PASSWORD} characters.`;
    else if (form.next === form.current) found.next = "Choose a password you are not using now.";
    if (form.again !== form.next) found.again = "The passwords do not match.";
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setForm({ current: "", next: "", again: "" });
    notify("The form works. No password is stored in this demo.");
  };

  const field = (key: keyof typeof form, label: string, autoComplete: string) => (
    <Field label={label} htmlFor={`password-${key}`} error={errors[key]}>
      <input id={`password-${key}`} type="password" autoComplete={autoComplete} value={form[key]} aria-invalid={Boolean(errors[key])} onChange={(event) => { setForm((prev) => ({ ...prev, [key]: event.target.value })); setErrors((prev) => ({ ...prev, [key]: undefined })); }} className={INPUT_CLASS} />
    </Field>
  );

  return (
    <Block title="Change password" note={`At least ${MINIMUM_PASSWORD} characters.`} className="max-w-md">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {field("current", "Current password", "current-password")}
        {field("next", "New password", "new-password")}
        {field("again", "New password again", "new-password")}
        <button type="submit" className={KEY_BUTTON}>Change password</button>
      </form>
    </Block>
  );
}
