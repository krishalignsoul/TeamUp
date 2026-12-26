"use client";

import { useState } from "react";
import { EmptyState, Field, INPUT_CLASS, Notice, PageHeader, Panel, PRIMARY_BUTTON, StatusChip, Tabs, TEXT_LINK, TEXTAREA_CLASS } from "@/components/PanelUI/PanelUI";
import { ATTACHMENT_MAX_COUNT, ATTACHMENT_MAX_MB, ATTACHMENT_TYPES, SUPPORT_CATEGORIES } from "@/content/TurfPanel/business";
import { DEMO_TODAY } from "@/content/TurfPanel/grounds";
import type { SupportRequest } from "@/content/TurfPanel/turf.types";
import { formatDate } from "@/lib/turfPanel";
import { useTurfData } from "@/app/TurfPanel/layout/TurfDataProvider";

type SupportTab = "requests" | "new";

export default function Support() {
  const { supportRequests } = useTurfData();
  const [tab, setTab] = useState<SupportTab>("requests");

  return (
    <div className="space-y-4">
      <PageHeader title="Support" description="Ask TeamUp for help and follow the replies." />
      <Tabs
        label="Support sections"
        active={tab}
        onChange={setTab}
        items={[{ id: "requests", label: `My requests (${supportRequests.length})` }, { id: "new", label: "New request" }]}
      />
      {tab === "new" ? (
        <RequestForm onSent={() => setTab("requests")} />
      ) : supportRequests.length === 0 ? (
        <EmptyState title="No requests yet" text="Send one when you need help." />
      ) : (
        <div className="grid items-start gap-4 xl:grid-cols-2">
          {supportRequests.map((item) => <RequestCard key={item.id} request={item} />)}
        </div>
      )}
    </div>
  );
}

function RequestCard({ request }: { request: SupportRequest }) {
  const { setSupportRequests, notify } = useTurfData();
  const [reply, setReply] = useState("");

  return (
    <Panel title={request.subject} note={`${request.id}, ${request.category}, sent ${formatDate(request.submittedOn)}`} action={<StatusChip status={request.status} />}>
      <ul className="space-y-3">
        {request.messages.map((message, index) => (
          <li key={index} className={`rounded-xl border border-border p-3 text-sm ${message.author === "You" ? "ml-6 bg-card-hover" : "mr-6 bg-background"}`}>
            <p className="whitespace-pre-line text-body-text">{message.text}</p>
            <p className="mt-1 text-xs text-secondary-text">{message.author}, {formatDate(message.sentOn)}</p>
          </li>
        ))}
      </ul>
      {request.attachments.length > 0 && <p className="mt-3 text-xs break-words text-secondary-text">Attached: {request.attachments.join(", ")}</p>}
      {request.status !== "Resolved" && (
        <form
          className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end"
          onSubmit={(event) => {
            event.preventDefault();
            if (!reply.trim()) return;
            setSupportRequests((prev) =>
              prev.map((item) => (item.id === request.id ? { ...item, messages: [...item.messages, { author: "You", text: reply.trim(), sentOn: DEMO_TODAY }] } : item)),
            );
            setReply("");
            notify(`Reply added to ${request.id}.`);
          }}
        >
          <Field label="Add a reply" htmlFor={`support-${request.id}`} className="flex-1">
            <input id={`support-${request.id}`} value={reply} onChange={(event) => setReply(event.target.value)} className={INPUT_CLASS} />
          </Field>
          <button type="submit" disabled={!reply.trim()} className={`${PRIMARY_BUTTON} h-10`}>Send</button>
        </form>
      )}
    </Panel>
  );
}

function RequestForm({ onSent }: { onSent: () => void }) {
  const { setSupportRequests, notify } = useTurfData();
  const [form, setForm] = useState({ category: "", subject: "", description: "" });
  const [files, setFiles] = useState<string[]>([]);
  const [error, setError] = useState("");

  const update = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setError("");
  };

  const handleFiles = (event: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (chosen.some((file) => !ATTACHMENT_TYPES.includes(file.type) || file.size > ATTACHMENT_MAX_MB * 1024 * 1024)) {
      return setError(`Screenshots must be PNG, JPG or WebP, up to ${ATTACHMENT_MAX_MB} MB each.`);
    }
    if (files.length + chosen.length > ATTACHMENT_MAX_COUNT) return setError(`You can attach up to ${ATTACHMENT_MAX_COUNT} screenshots.`);
    setFiles((prev) => [...prev, ...chosen.map((file) => file.name)]);
    setError("");
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!form.category) return setError("Choose a category.");
    if (!form.subject.trim()) return setError("Enter a subject.");
    if (!form.description.trim()) return setError("Describe the problem.");

    setSupportRequests((prev) => [
      {
        id: `SR-${78 + prev.length}`,
        category: form.category,
        subject: form.subject.trim(),
        submittedOn: DEMO_TODAY,
        status: "Pending",
        attachments: files,
        messages: [{ author: "You", text: form.description.trim(), sentOn: DEMO_TODAY }],
      },
      ...prev,
    ]);
    notify("Support request created. You can follow it here.");
    onSent();
  };

  return (
    <Panel title="New request" className="max-w-3xl">
      <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
        <Field label="Category" htmlFor="support-category">
          <select id="support-category" value={form.category} onChange={(event) => update("category", event.target.value)} className={INPUT_CLASS}>
            <option value="">Choose a category</option>
            {SUPPORT_CATEGORIES.map((item) => <option key={item}>{item}</option>)}
          </select>
        </Field>
        <Field label="Subject" htmlFor="support-subject">
          <input id="support-subject" value={form.subject} onChange={(event) => update("subject", event.target.value)} className={INPUT_CLASS} />
        </Field>
        <Field label="What happened?" htmlFor="support-description" className="sm:col-span-2">
          <textarea id="support-description" value={form.description} onChange={(event) => update("description", event.target.value)} className={`${TEXTAREA_CLASS} min-h-36!`} />
        </Field>
        <div className="sm:col-span-2">
          <Field label="Screenshots (optional)" htmlFor="support-files" hint={`Up to ${ATTACHMENT_MAX_COUNT} PNG, JPG or WebP files, ${ATTACHMENT_MAX_MB} MB each.`}>
            <input
              id="support-files"
              type="file"
              multiple
              accept={ATTACHMENT_TYPES.join(",")}
              onChange={handleFiles}
              className="mt-1 block w-full text-sm text-secondary-text file:mr-3 file:cursor-pointer file:rounded-xl file:border file:border-solid file:border-border file:bg-background file:px-4 file:py-2 file:text-xs file:font-semibold file:text-heading"
            />
          </Field>
          {files.length > 0 && (
            <ul className="mt-2 space-y-1">
              {files.map((file, index) => (
                <li key={`${file}-${index}`} className="flex items-center gap-3 text-sm text-heading">
                  <span className="min-w-0 truncate">{file}</span>
                  <button type="button" aria-label={`Remove ${file}`} onClick={() => setFiles((prev) => prev.filter((_, position) => position !== index))} className={TEXT_LINK}>Remove</button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {error && <div role="alert" className="sm:col-span-2"><Notice tone="error">{error}</Notice></div>}
        <div className="flex justify-end sm:col-span-2">
          <button type="submit" className={PRIMARY_BUTTON}>Send request</button>
        </div>
      </form>
    </Panel>
  );
}
