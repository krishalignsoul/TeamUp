"use client";

import { useState } from "react";
import { DetailList, Field, INPUT_CLASS, Notice, PageHeader, Panel, PRIMARY_BUTTON, StatusChip, TEXTAREA_CLASS } from "@/components/PanelUI/PanelUI";
import { DEMO_TODAY } from "@/content/TurfPanel/grounds";
import { formatDate } from "@/lib/turfPanel";
import { EMAIL_REGEX, PHONE_REGEX } from "@/lib/utils";
import { useTurfData } from "@/app/TurfPanel/layout/TurfDataProvider";

type FormErrors = Partial<Record<"name" | "ownerName" | "email" | "phone" | "address", string>>;

export default function TurfDetails() {
  const { business, setBusiness, notify } = useTurfData();
  const [form, setForm] = useState(business);
  const [errors, setErrors] = useState<FormErrors>({});

  const update = (key: keyof FormErrors, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: FormErrors = {};
    if (!form.name.trim()) nextErrors.name = "Enter the turf name.";
    if (!form.ownerName.trim()) nextErrors.ownerName = "Enter the owner name.";
    if (!EMAIL_REGEX.test(form.email.trim())) nextErrors.email = "Enter a valid email address.";
    if (!PHONE_REGEX.test(form.phone.trim())) nextErrors.phone = "Enter a valid phone number.";
    if (!form.address.trim()) nextErrors.address = "Enter the turf address.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setBusiness({ ...form, approval: "Pending", submittedOn: DEMO_TODAY, reviewedOn: undefined, rejectionReason: undefined });
    notify("Turf details sent to Admin for approval.");
  };

  const fields = [
    { key: "name", label: "Turf name", type: "text", autoComplete: "organization" },
    { key: "ownerName", label: "Owner name", type: "text", autoComplete: "name" },
    { key: "email", label: "Business email", type: "email", autoComplete: "email" },
    { key: "phone", label: "Business phone", type: "tel", autoComplete: "tel" },
  ] as const;

  return (
    <div className="space-y-4">
      <PageHeader title="Turf Details" description="Your registered business details and Admin's decision on them." />

      {business.approval === "Rejected" && (
        <Notice tone="error">
          <p className="font-semibold">Admin rejected your registration.</p>
          <p className="mt-1">{business.rejectionReason}</p>
        </Notice>
      )}

      <div className="grid items-start gap-4 xl:grid-cols-12">
        <Panel title="Business details" className="xl:col-span-8">
          <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
            {fields.map((field) => (
              <Field key={field.key} label={field.label} htmlFor={`turf-${field.key}`} error={errors[field.key]}>
                <input
                  id={`turf-${field.key}`}
                  type={field.type}
                  autoComplete={field.autoComplete}
                  value={form[field.key]}
                  aria-invalid={Boolean(errors[field.key])}
                  aria-describedby={errors[field.key] ? `turf-${field.key}-error` : undefined}
                  onChange={(event) => update(field.key, event.target.value)}
                  className={INPUT_CLASS}
                />
              </Field>
            ))}
            <Field label="Turf address" htmlFor="turf-address" error={errors.address} className="sm:col-span-2">
              <textarea
                id="turf-address"
                value={form.address}
                aria-invalid={Boolean(errors.address)}
                aria-describedby={errors.address ? "turf-address-error" : undefined}
                onChange={(event) => update("address", event.target.value)}
                className={TEXTAREA_CLASS}
              />
            </Field>
            <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
              <p className="text-xs text-secondary-text">Admin reviews every change before it goes live.</p>
              <button type="submit" className={PRIMARY_BUTTON}>Save and send for approval</button>
            </div>
          </form>
        </Panel>

        <Panel title="Approval status" className="xl:col-span-4">
          <DetailList
            items={[
              { label: "Status", value: <StatusChip status={business.approval} /> },
              { label: "Submitted", value: formatDate(business.submittedOn) },
              { label: "Reviewed", value: business.reviewedOn ? formatDate(business.reviewedOn) : "Waiting for Admin" },
              ...(business.rejectionReason ? [{ label: "Reason", value: business.rejectionReason }] : []),
            ]}
          />
        </Panel>
      </div>
    </div>
  );
}
