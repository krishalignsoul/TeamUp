"use client";

import { useState } from "react";
import {
  DataTable,
  EmptyState,
  Field,
  INPUT_CLASS,
  Modal,
  Notice,
  PageHeader,
  Panel,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  StatusChip,
  Tabs,
} from "@/components/PanelUI/PanelUI";
import { DEMO_TODAY } from "@/content/TurfPanel/grounds";
import type { Offer } from "@/content/TurfPanel/turf.types";
import { formatDate, formatMoney } from "@/lib/turfPanel";
import { useTurfData } from "@/app/TurfPanel/layout/TurfDataProvider";

const EMPTY_OFFER: Offer = {
  id: "",
  code: "",
  title: "",
  groundId: "",
  discountType: "Percent",
  discountValue: 10,
  maximumDiscount: 300,
  minimumBooking: 0,
  redemptionLimit: 50,
  perUserLimit: 1,
  startsOn: DEMO_TODAY,
  endsOn: "",
  active: true,
};

function getOfferStatus(offer: Offer, used: number) {
  if (!offer.active) return "Inactive";
  if (offer.endsOn < DEMO_TODAY) return "Expired";
  if (used >= offer.redemptionLimit) return "Limit reached";
  return offer.startsOn > DEMO_TODAY ? "Scheduled" : "Active";
}

export default function Offers() {
  const { offers, setOffers, redemptions, grounds, notify } = useTurfData();
  const [tab, setTab] = useState<"offers" | "redemptions">("offers");
  const [editing, setEditing] = useState<Offer | null>(null);

  const saveOffer = (offer: Offer) => {
    const saved = { ...offer, id: offer.id || `OF-${offers.length + 1}` };
    setOffers((prev) => (offer.id ? prev.map((item) => (item.id === offer.id ? saved : item)) : [...prev, saved]));
    notify(`Offer ${saved.code} saved.`);
    setEditing(null);
  };

  return (
    <div className="space-y-4">
      <PageHeader title="Offers" description="Discounts for your own grounds. TeamUp checks the dates and limits at checkout.">
        <button type="button" onClick={() => setEditing(EMPTY_OFFER)} className={PRIMARY_BUTTON}>Create offer</button>
      </PageHeader>

      <Tabs
        label="Offer sections"
        active={tab}
        onChange={setTab}
        items={[{ id: "offers", label: "Offers" }, { id: "redemptions", label: "Redemptions" }]}
      />

      {tab === "offers" ? (
        offers.length === 0 ? (
          <EmptyState title="No offers yet" text="Create one to give players a discount." />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {offers.map((offer) => {
              const used = redemptions.filter((item) => item.offerId === offer.id).length;
              return (
                <Panel key={offer.id} title={offer.title} note={offer.groundId ? grounds.find((item) => item.id === offer.groundId)?.name : "All grounds"} action={<StatusChip status={getOfferStatus(offer, used)} />}>
                  <p className="text-lg font-bold tracking-tight text-heading">{offer.code}</p>
                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                    {[
                      ["Discount", offer.discountType === "Percent" ? `${offer.discountValue}%, up to ${formatMoney(offer.maximumDiscount)}` : formatMoney(offer.discountValue)],
                      ["Minimum booking", formatMoney(offer.minimumBooking)],
                      ["Used", `${used} of ${offer.redemptionLimit}`],
                      ["Per player", String(offer.perUserLimit)],
                      ["Starts", formatDate(offer.startsOn)],
                      ["Ends", formatDate(offer.endsOn)],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <dt className="text-xs text-secondary-text">{label}</dt>
                        <dd className="font-medium text-heading">{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-4 flex gap-2">
                    <button type="button" aria-label={`Edit ${offer.code}`} onClick={() => setEditing(offer)} className={SECONDARY_BUTTON}>Edit</button>
                    <button
                      type="button"
                      aria-label={`${offer.active ? "Deactivate" : "Activate"} ${offer.code}`}
                      onClick={() => {
                        setOffers((prev) => prev.map((item) => (item.id === offer.id ? { ...item, active: !item.active } : item)));
                        notify(`Offer ${offer.code} ${offer.active ? "deactivated" : "activated"}.`);
                      }}
                      className={SECONDARY_BUTTON}
                    >
                      {offer.active ? "Deactivate" : "Activate"}
                    </button>
                  </div>
                </Panel>
              );
            })}
          </div>
        )
      ) : (
        <Panel title="Redemptions">
          <DataTable label="Offer redemptions" columns={["Offer", "Customer", "Booking", "Discount", "Used on"]}>
            {redemptions.map((item) => (
              <tr key={item.id}>
                <td className="font-semibold text-heading">{offers.find((offer) => offer.id === item.offerId)?.code}</td>
                <td>{item.customer}</td>
                <td>{item.bookingId}</td>
                <td className="tabular-nums">{formatMoney(item.discount)}</td>
                <td className="whitespace-nowrap">{formatDate(item.redeemedOn)}</td>
              </tr>
            ))}
          </DataTable>
        </Panel>
      )}

      {editing && <OfferForm offer={editing} onSave={saveOffer} onClose={() => setEditing(null)} />}
    </div>
  );
}

function OfferForm({ offer, onSave, onClose }: { offer: Offer; onSave: (offer: Offer) => void; onClose: () => void }) {
  const { offers, redemptions, grounds } = useTurfData();
  const [form, setForm] = useState({
    ...offer,
    discountValue: String(offer.discountValue),
    maximumDiscount: String(offer.maximumDiscount),
    minimumBooking: String(offer.minimumBooking),
    redemptionLimit: String(offer.redemptionLimit),
    perUserLimit: String(offer.perUserLimit),
  });
  const [error, setError] = useState("");
  const used = redemptions.filter((item) => item.offerId === offer.id).length;

  const update = (change: Partial<typeof form>) => {
    setForm((prev) => ({ ...prev, ...change }));
    setError("");
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const code = form.code.trim().toUpperCase();
    const isWhole = (value: string) => value.trim() !== "" && Number.isInteger(Number(value)) && Number(value) >= 0;
    if (!form.title.trim()) return setError("Enter a title.");
    if (!/^[A-Z0-9]{4,20}$/.test(code)) return setError("Use 4 to 20 letters and numbers for the code.");
    if (offers.some((item) => item.id !== offer.id && item.code === code)) return setError(`You already have an offer with the code ${code}.`);
    if (![form.discountValue, form.maximumDiscount, form.minimumBooking, form.redemptionLimit, form.perUserLimit].every(isWhole)) return setError("Use whole numbers of 0 or more.");
    if (Number(form.discountValue) < 1) return setError("The discount must be above 0.");
    if (form.discountType === "Percent" && Number(form.discountValue) > 100) return setError("A percentage cannot be more than 100.");
    if (form.discountType === "Percent" && Number(form.maximumDiscount) < 1) return setError("Enter the largest discount in rupees.");
    if (form.discountType === "Flat" && Number(form.minimumBooking) < Number(form.discountValue)) return setError("The minimum booking must be at least the discount amount.");
    if (Number(form.perUserLimit) < 1) return setError("Each player must be able to use it at least once.");
    if (Number(form.redemptionLimit) < Math.max(used, 1)) return setError(used ? `It has already been used ${used} times.` : "The total limit must be at least 1.");
    if (!form.startsOn || !form.endsOn) return setError("Choose the start and end dates.");
    if (form.endsOn < form.startsOn) return setError("The end date must be on or after the start date.");

    onSave({
      ...form,
      code,
      title: form.title.trim(),
      discountValue: Number(form.discountValue),
      maximumDiscount: form.discountType === "Percent" ? Number(form.maximumDiscount) : Number(form.discountValue),
      minimumBooking: Number(form.minimumBooking),
      redemptionLimit: Number(form.redemptionLimit),
      perUserLimit: Number(form.perUserLimit),
    });
  };

  const numberField = (key: "discountValue" | "maximumDiscount" | "minimumBooking" | "redemptionLimit" | "perUserLimit", label: string) => (
    <Field label={label} htmlFor={`offer-${key}`}>
      <input id={`offer-${key}`} type="number" min="0" value={form[key]} onChange={(event) => update({ [key]: event.target.value })} className={INPUT_CLASS} />
    </Field>
  );

  return (
    <Modal title={offer.id ? `Edit ${offer.code}` : "Create Offer"} onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
        <Field label="Title" htmlFor="offer-title" className="sm:col-span-2">
          <input id="offer-title" value={form.title} onChange={(event) => update({ title: event.target.value })} className={INPUT_CLASS} />
        </Field>
        <Field label="Code" htmlFor="offer-code">
          <input id="offer-code" value={form.code} onChange={(event) => update({ code: event.target.value.toUpperCase() })} className={INPUT_CLASS} />
        </Field>
        <Field label="Ground" htmlFor="offer-ground">
          <select id="offer-ground" value={form.groundId} onChange={(event) => update({ groundId: event.target.value })} className={INPUT_CLASS}>
            <option value="">All grounds</option>
            {grounds.filter((item) => item.published).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </Field>
        <Field label="Discount type" htmlFor="offer-type">
          <select id="offer-type" value={form.discountType} onChange={(event) => update({ discountType: event.target.value as Offer["discountType"] })} className={INPUT_CLASS}>
            <option value="Percent">Percentage</option>
            <option value="Flat">Fixed amount</option>
          </select>
        </Field>
        {numberField("discountValue", form.discountType === "Percent" ? "Discount (%)" : "Discount (₹)")}
        {form.discountType === "Percent" && numberField("maximumDiscount", "Largest discount (₹)")}
        {numberField("minimumBooking", "Minimum booking (₹)")}
        {numberField("redemptionLimit", "Total uses")}
        {numberField("perUserLimit", "Uses per player")}
        <Field label="Starts on" htmlFor="offer-start">
          <input id="offer-start" type="date" value={form.startsOn} onChange={(event) => update({ startsOn: event.target.value })} className={INPUT_CLASS} />
        </Field>
        <Field label="Ends on" htmlFor="offer-end">
          <input id="offer-end" type="date" min={form.startsOn} value={form.endsOn} onChange={(event) => update({ endsOn: event.target.value })} className={INPUT_CLASS} />
        </Field>
        {error && <div role="alert" className="sm:col-span-2"><Notice tone="error">{error}</Notice></div>}
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" onClick={onClose} className={SECONDARY_BUTTON}>Cancel</button>
          <button type="submit" className={PRIMARY_BUTTON}>Save offer</button>
        </div>
      </form>
    </Modal>
  );
}
