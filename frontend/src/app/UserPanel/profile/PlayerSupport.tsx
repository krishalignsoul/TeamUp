"use client";

import { useState } from "react";
import { useUserData } from "@/app/UserPanel/layout/UserDataProvider";
import Messages from "@/components/PlayerUI/Messages";
import { Block, KEY_BUTTON, LINE_BUTTON, LINK } from "@/components/PlayerUI/PlayerUI";
import { EmptyState, Field, INPUT_CLASS, Notice, StatusChip, TEXTAREA_CLASS } from "@/components/PanelUI/PanelUI";
import { DEMO_TODAY } from "@/content/TurfPanel/grounds";
import type { SupportRequest } from "@/content/TurfPanel/turf.types";
import { ATTACHMENT_MAX_COUNT, ATTACHMENT_MAX_MB, ATTACHMENT_TYPES, PLAYER_SUPPORT_CATEGORIES } from "@/content/UserPanel/account";
import { formatDate } from "@/lib/turfPanel";

export default function PlayerSupport() {
  const { supportRequests } = useUserData();
  return (
    <div className="grid items-start gap-10 lg:grid-cols-2">
      <Block title="Your requests">
        {supportRequests.length === 0 ? <EmptyState title="No requests yet" text="Write to us when you need help." /> : <div className="space-y-5">{supportRequests.map((item) => <Request key={item.id} request={item} />)}</div>}
      </Block>
      <NewRequest />
    </div>
  );
}

function Request({ request }: { request: SupportRequest }) {
  const { setSupportRequests, notify } = useUserData();
  const [reply, setReply] = useState("");

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!reply.trim()) return;
    setSupportRequests((prev) => prev.map((item) => (item.id === request.id ? { ...item, messages: [...item.messages, { author: "You", text: reply.trim(), sentOn: DEMO_TODAY }] } : item)));
    setReply("");
    notify(`Reply added to ${request.id}.`);
  };

  return (
    <article className="rounded-2xl border border-border bg-card p-5">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-heading">{request.subject}</h3>
          <p className="text-xs text-secondary-text">{request.id}, {request.category}, {formatDate(request.submittedOn)}</p>
        </div>
        <StatusChip status={request.status} />
      </div>
      <Messages messages={request.messages} />
      {request.attachments.length > 0 && <p className="mt-3 text-xs break-words text-secondary-text">Attached: {request.attachments.join(", ")}</p>}
      {request.status !== "Resolved" && (
        <form onSubmit={handleSubmit} className="mt-4 flex items-end gap-3">
          <Field label="Add a reply" htmlFor={`reply-${request.id}`} className="flex-1">
            <input id={`reply-${request.id}`} value={reply} onChange={(event) => setReply(event.target.value)} className={INPUT_CLASS} />
          </Field>
          <button type="submit" disabled={!reply.trim()} className={LINE_BUTTON}>Send</button>
        </form>
      )}
    </article>
  );
}

function NewRequest() {
  const { setSupportRequests, notify } = useUserData();
  const [form, setForm] = useState({ category: "", subject: "", text: "" });
  const [files, setFiles] = useState<string[]>([]);
  const [error, setError] = useState("");

  const update = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  };

  const handleFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (chosen.some((file) => !ATTACHMENT_TYPES.includes(file.type) || file.size > ATTACHMENT_MAX_MB * 1024 * 1024)) return setError(`Screenshots must be PNG, JPG or WebP, up to ${ATTACHMENT_MAX_MB} MB each.`);
    if (files.length + chosen.length > ATTACHMENT_MAX_COUNT) return setError(`You can attach up to ${ATTACHMENT_MAX_COUNT} screenshots.`);
    setFiles((prev) => [...prev, ...chosen.map((file) => file.name)]);
    setError("");
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.category) return setError("Choose what it is about.");
    if (!form.subject.trim()) return setError("Enter a subject.");
    if (!form.text.trim()) return setError("Tell us what happened.");
    setSupportRequests((prev) => [
      { id: `SR-${81 + prev.length}`, category: form.category, subject: form.subject.trim(), submittedOn: DEMO_TODAY, status: "Pending", attachments: files, messages: [{ author: "You", text: form.text.trim(), sentOn: DEMO_TODAY }] },
      ...prev,
    ]);
    setForm({ category: "", subject: "", text: "" });
    setFiles([]);
    notify("Request sent. Replies show up under Your requests.");
  };

  return (
    <Block title="Write to us">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Field label="What is it about?" htmlFor="help-category">
          <select id="help-category" value={form.category} onChange={(event) => update("category", event.target.value)} className={INPUT_CLASS}>
            <option value="">Choose one</option>
            {PLAYER_SUPPORT_CATEGORIES.map((item) => <option key={item}>{item}</option>)}
          </select>
        </Field>
        <Field label="Subject" htmlFor="help-subject">
          <input id="help-subject" value={form.subject} maxLength={80} onChange={(event) => update("subject", event.target.value)} className={INPUT_CLASS} />
        </Field>
        <Field label="What happened?" htmlFor="help-text">
          <textarea id="help-text" value={form.text} onChange={(event) => update("text", event.target.value)} className={TEXTAREA_CLASS} />
        </Field>
        <Field label="Screenshots (optional)" htmlFor="help-files" hint={`Up to ${ATTACHMENT_MAX_COUNT} PNG, JPG or WebP files, ${ATTACHMENT_MAX_MB} MB each.`}>
          <input id="help-files" type="file" multiple accept={ATTACHMENT_TYPES.join(",")} onChange={handleFiles} className="mt-1 block w-full text-sm text-secondary-text file:mr-3 file:cursor-pointer file:rounded-lg file:border file:border-solid file:border-border file:bg-card file:px-4 file:py-2 file:text-sm file:font-semibold file:text-heading" />
        </Field>
        {files.length > 0 && (
          <ul className="space-y-1 text-sm text-heading">
            {files.map((file, idx) => (
              <li key={`${file}-${idx}`} className="flex items-center gap-3"><span className="min-w-0 truncate">{file}</span><button type="button" onClick={() => setFiles((prev) => prev.filter((_, position) => position !== idx))} className={LINK}>Remove<span className="sr-only"> {file}</span></button></li>
            ))}
          </ul>
        )}
        {error && <div role="alert"><Notice tone="error">{error}</Notice></div>}
        <button type="submit" className={KEY_BUTTON}>Send request</button>
      </form>
    </Block>
  );
}
