"use client";

import Link from "next/link";
import { IconCheck, IconPhone } from "@tabler/icons-react";
import { useRef, useState } from "react";
import { ChipGroup, TextField, makeRef } from "@/components/IntakeForm";
import { dispatchWebhookUrl, intakeWebhookUrl, site } from "@/lib/content";
import { rates, usd } from "@/lib/pricing";

const READY = ["Ready now", "Within 1 hour", "Later today"];
const CONTENTS = ["Specimens", "Medication", "Medical supplies", "Documents", "Other"];
const TEMPS = ["Room temperature", "Refrigerated", "Frozen"];

type Data = {
  name: string;
  organization: string;
  phone: string;
  email: string;
  pickupAddress: string;
  dropoffAddress: string;
  ready: string;
  contents: string[];
  temperature: string;
  notes: string;
  consent: boolean;
  website: string;
};

const EMPTY: Data = {
  name: "",
  organization: "",
  phone: "",
  email: "",
  pickupAddress: "",
  dropoffAddress: "",
  ready: "",
  contents: [],
  temperature: "Room temperature",
  notes: "",
  consent: false,
  website: ""
};

type Errors = Partial<Record<keyof Data, string>>;

function validate(d: Data): Errors {
  const e: Errors = {};
  if (!d.name.trim()) e.name = "Enter your name.";
  if (!d.organization.trim()) e.organization = "Enter your organization.";
  if (d.phone.replace(/\D/g, "").length < 10) e.phone = "Enter a phone number we can call to confirm.";
  if (d.email && !/^\S+@\S+\.\S+$/.test(d.email)) e.email = "Check the email address.";
  if (!d.pickupAddress.trim()) e.pickupAddress = "Enter the pickup address.";
  if (!d.dropoffAddress.trim()) e.dropoffAddress = "Enter the drop-off address.";
  if (!d.ready) e.ready = "Choose when it's ready.";
  if (!d.contents.length) e.contents = "Choose what we're picking up.";
  if (!d.consent) e.consent = "Please confirm to continue.";
  return e;
}

/** Weekday 7am–7pm counts as standard hours. */
function isAfterHours(now = new Date()): boolean {
  const day = now.getDay();
  const hour = now.getHours();
  return day === 0 || day === 6 || hour < 7 || hour >= 19;
}

function toPayload(d: Data, ref: string): Record<string, string> {
  const after = isAfterHours();
  const fields: Record<string, string> = {
    request_type: "STAT pickup",
    reference_id: ref,
    submitted_at: new Date().toISOString(),
    lead_priority: "High",
    deal_priority: "high",
    name: d.name.trim(),
    first_name: d.name.trim().split(/\s+/)[0] ?? "",
    organization: d.organization.trim(),
    phone: d.phone.trim(),
    email: d.email.trim(),
    pickup_address: d.pickupAddress.trim(),
    dropoff_address: d.dropoffAddress.trim(),
    ready_time: d.ready,
    contents: d.contents.join(", "),
    temperature: d.temperature,
    after_hours: after ? "Yes" : "No",
    estimate_range: `${usd(rates.stat[0].price)}–${usd(rates.stat[2].price)} by distance${after ? " (+ after-hours rate)" : ""}`,
    notes: d.notes.trim(),
    consent: d.consent ? "Yes" : "No",
    page_url: typeof window !== "undefined" ? window.location.href : ""
  };
  const labels: [string, string][] = [
    ["organization", "Organization"],
    ["name", "Contact"],
    ["phone", "Phone"],
    ["email", "Email"],
    ["pickup_address", "Pickup"],
    ["dropoff_address", "Drop-off"],
    ["ready_time", "Ready"],
    ["contents", "Contents"],
    ["temperature", "Temperature"],
    ["after_hours", "After hours"],
    ["estimate_range", "Price"],
    ["notes", "Notes"],
    ["reference_id", "Reference"]
  ];
  return {
    ...fields,
    email_subject: `STAT PICKUP: ${fields.organization} — ${fields.ready_time}`,
    summary: labels
      .filter(([k]) => fields[k])
      .map(([k, l]) => `${l}: ${fields[k]}`)
      .join("\n")
  };
}

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; ref: string } | { kind: "error" };

export function StatRequestForm() {
  const [data, setData] = useState<Data>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const formRef = useRef<HTMLFormElement>(null);

  const set = <K extends keyof Data>(k: K, v: Data[K]) => {
    setData((d) => ({ ...d, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    const e = validate(data);
    setErrors(e);
    if (Object.values(e).some(Boolean)) {
      const first = formRef.current?.querySelector<HTMLElement>("[aria-invalid='true'] input, input[aria-invalid='true']");
      first?.focus();
      return;
    }
    const ref = makeRef().replace("OPG-", "STAT-");
    if (data.website) {
      setStatus({ kind: "sent", ref });
      return;
    }
    setStatus({ kind: "sending" });
    try {
      const payload = toPayload(data, ref);
      const res = await fetch(intakeWebhookUrl, { method: "POST", body: new URLSearchParams(payload) });
      if (!res.ok) throw new Error(String(res.status));
      if (dispatchWebhookUrl) {
        // Best-effort: creates the Detrack pickup and drop-off jobs. The email alert above is the source of truth.
        fetch(dispatchWebhookUrl, { method: "POST", body: new URLSearchParams(payload), keepalive: true }).catch(() => {});
      }
      setStatus({ kind: "sent", ref });
    } catch {
      setStatus({ kind: "error" });
    }
  };

  if (status.kind === "sent") {
    return (
      <div className="intake-card" role="status">
        <span className="intake-success-icon">
          <IconCheck size={22} aria-hidden="true" />
        </span>
        <h2 className="intake-step-title">Request received.</h2>
        <p className="intake-copy">
          We&apos;ll call you at <strong>{data.phone}</strong> to confirm the pickup, driver, and price. A STAT run is
          not booked until we confirm by phone.
        </p>
        <p className="intake-ref">
          Reference: <strong>{status.ref}</strong>
        </p>
        <p className="intake-copy">
          Once a driver is assigned, we&apos;ll {data.email ? "email" : "text"} you a live tracking link. Clients can
          also follow deliveries in their client portal.
        </p>
        <p className="intake-copy">
          Haven&apos;t heard from us in 15 minutes? Call{" "}
          <a className="intake-link" href={site.phoneHref}>
            {site.phoneDisplay}
          </a>
          .
        </p>
        <Link className="btn-secondary mt-2 px-5 py-2.5 text-[14px]" href="/">
          Back to home
        </Link>
      </div>
    );
  }

  return (
    <form ref={formRef} className="intake-card" onSubmit={submit} noValidate>
      <h2 className="intake-step-title">Request a STAT pickup</h2>
      <div className="intake-hp" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" value={data.website} onChange={(e) => set("website", e.target.value)} />
      </div>
      <div className="intake-grid">
        <TextField label="Your name" name="name" value={data.name} onChange={(v) => set("name", v)} error={errors.name} autoComplete="name" />
        <TextField label="Organization" name="organization" value={data.organization} onChange={(v) => set("organization", v)} error={errors.organization} autoComplete="organization" />
        <TextField label="Phone" name="phone" type="tel" inputMode="tel" value={data.phone} onChange={(v) => set("phone", v)} error={errors.phone} autoComplete="tel" />
        <TextField label="Email" name="email" type="email" inputMode="email" value={data.email} onChange={(v) => set("email", v)} error={errors.email} autoComplete="email" optional />
        <div className="intake-span">
          <TextField label="Pickup address" name="pickupAddress" value={data.pickupAddress} onChange={(v) => set("pickupAddress", v)} error={errors.pickupAddress} placeholder="Street, suite, city" />
        </div>
        <div className="intake-span">
          <TextField label="Drop-off address" name="dropoffAddress" value={data.dropoffAddress} onChange={(v) => set("dropoffAddress", v)} error={errors.dropoffAddress} placeholder="Street, suite, city" />
        </div>
        <div className="intake-span">
          <ChipGroup legend="When is it ready?" name="ready" options={READY} value={data.ready} onChange={(v) => set("ready", v as string)} error={errors.ready} />
        </div>
        <div className="intake-span">
          <ChipGroup legend="What are we picking up?" hint="(choose all that apply)" name="contents" options={CONTENTS} value={data.contents} multiple onChange={(v) => set("contents", v as string[])} error={errors.contents} />
        </div>
        <div className="intake-span">
          <ChipGroup legend="Temperature" name="temperature" options={TEMPS} value={data.temperature} onChange={(v) => set("temperature", v as string)} />
        </div>
        <div className="intake-span intake-field">
          <label className="intake-label" htmlFor="notes">
            Anything the driver should know? <span className="intake-hint">(optional)</span>
          </label>
          <textarea id="notes" name="notes" rows={2} className="intake-input" placeholder="Suite, contact at pickup, deadline" value={data.notes} onChange={(e) => set("notes", e.target.value)} />
        </div>
      </div>
      <p className="intake-phi">Please don&apos;t include patient names or other health information.</p>
      <label className="intake-consent">
        <input type="checkbox" checked={data.consent} onChange={(e) => set("consent", e.target.checked)} aria-invalid={errors.consent ? true : undefined} />
        <span>I understand OP Genesis will call to confirm before dispatching, and I agree to be contacted about this request.</span>
      </label>
      {errors.consent ? <p className="intake-error">{errors.consent}</p> : null}
      {status.kind === "error" ? (
        <p className="intake-error" role="alert">
          We couldn&apos;t send that. Please call{" "}
          <a className="intake-link" href={site.phoneHref}>
            {site.phoneDisplay}
          </a>{" "}
          and we&apos;ll dispatch by phone.
        </p>
      ) : null}
      <div className="intake-actions">
        <a className="btn-secondary px-5 py-2.5 text-[14px]" href={site.phoneHref}>
          <IconPhone size={15} aria-hidden="true" /> Call instead
        </a>
        <button type="submit" className="btn-primary px-6 py-2.5 text-[14px]" disabled={status.kind === "sending"}>
          {status.kind === "sending" ? "Sending…" : "Send STAT request"}
        </button>
      </div>
    </form>
  );
}
