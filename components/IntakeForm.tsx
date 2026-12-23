"use client";

import Link from "next/link";
import { IconArrowLeft, IconArrowRight, IconCheck, IconLock, IconPhone } from "@tabler/icons-react";
import { useEffect, useRef, useState } from "react";
import { counties, crmWebhookUrl, intakeWebhookUrl, site } from "@/lib/content";
import { estimateMonthly, usd, type Estimate } from "@/lib/pricing";

/* ------------------------------------------------------------------ */
/* Options                                                             */
/* ------------------------------------------------------------------ */

const ORG_TYPES = [
  "Hospital / health system",
  "Independent laboratory",
  "Pharmacy",
  "Medical supplier",
  "Home health agency",
  "Physician practice / clinic",
  "Dental / veterinary",
  "Clinical trial / biopharma",
  "VA / government",
  "Other"
];

const SERVICES = [
  "Scheduled recurring route",
  "STAT / rush delivery",
  "Temperature-controlled transport",
  "Lab-to-lab transfer",
  "Medical supply distribution",
  "Dedicated multi-stop route"
];

const ITEMS = [
  "Lab specimens",
  "Prescriptions / medications",
  "Vaccines / biologics",
  "Medical supplies & equipment",
  "Documents / records"
];

const FREQUENCIES = ["Daily (Mon–Fri)", "2–4 days a week", "Weekly", "Varies"];
const PICKUPS_PER_DAY = ["1", "2–3", "4–6", "7–10", "More than 10"];
const TIME_WINDOWS = ["Early morning", "Midday", "Afternoon", "Evening"];
const STAT_VOLUME = ["Occasionally", "1–5 a week", "6–20 a week", "More than 20 a week"];
const TEMP_RANGES = ["Refrigerated (2–8°C)", "Frozen", "Controlled room temp", "Dry ice"];
const AFTER_HOURS = ["Not needed", "Evenings", "Weekends", "Evenings & weekends"];
const START_TIMING = ["As soon as possible", "Within 30 days", "1–3 months", "Just exploring"];
const CURRENT_PROVIDER = ["Another courier", "Our own staff / drivers", "Mix of both", "Nothing yet"];
const PAIN_POINTS = [
  "Late or missed pickups",
  "No real-time tracking",
  "Poor communication",
  "Documentation gaps",
  "Cost",
  "Not enough capacity",
  "Driver professionalism"
];
const CUSTODY = ["Required", "Nice to have", "Not needed"];
const PILOT = ["Yes", "Maybe", "Not right now"];
const CONTACT_PREF = ["Email", "Phone", "Either"];

/* ------------------------------------------------------------------ */
/* State                                                               */
/* ------------------------------------------------------------------ */

type FormData = {
  name: string;
  title: string;
  organization: string;
  orgType: string;
  email: string;
  phone: string;
  contactPref: string;
  services: string[];
  items: string[];
  locations: string;
  frequency: string;
  pickupsPerDay: string;
  timeWindows: string[];
  statVolume: string;
  tempRanges: string[];
  pickupArea: string;
  counties: string[];
  afterHours: string;
  startTiming: string;
  currentProvider: string;
  painPoints: string[];
  custody: string;
  pilot: string;
  notes: string;
  consent: boolean;
  website: string; // honeypot — real people never see or fill this
};

const EMPTY: FormData = {
  name: "",
  title: "",
  organization: "",
  orgType: "",
  email: "",
  phone: "",
  contactPref: "Either",
  services: [],
  items: [],
  locations: "",
  frequency: "",
  pickupsPerDay: "",
  timeWindows: [],
  statVolume: "",
  tempRanges: [],
  pickupArea: "",
  counties: [],
  afterHours: "Not needed",
  startTiming: "",
  currentProvider: "",
  painPoints: [],
  custody: "",
  pilot: "",
  notes: "",
  consent: false,
  website: ""
};

const STEPS = ["Your organization", "What you need", "Where & when", "Current setup"];
const DRAFT_KEY = "opg-intake-draft-v1";

type Status = { kind: "idle" } | { kind: "sending" } | { kind: "sent"; ref: string; viaEmail: boolean } | { kind: "error" };

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(step: number, d: FormData): Record<string, string> {
  const e: Record<string, string> = {};
  if (step === 0) {
    if (!d.name.trim()) e.name = "Please enter your name.";
    if (!d.organization.trim()) e.organization = "Please enter your organization.";
    if (!d.orgType) e.orgType = "Please choose one.";
    if (!EMAIL_RE.test(d.email.trim())) e.email = "Please enter a valid work email.";
    if (d.phone && d.phone.replace(/\D/g, "").length < 10) e.phone = "Please enter a 10-digit phone number.";
  }
  if (step === 1) {
    if (d.services.length === 0) e.services = "Choose at least one service.";
  }
  if (step === 2) {
    if (!d.pickupArea.trim()) e.pickupArea = "Tell us where pickups happen (city or ZIP codes).";
    if (!d.startTiming) e.startTiming = "Please choose one.";
  }
  if (step === 3) {
    if (!d.consent) e.consent = "Please confirm so we can contact you.";
  }
  return e;
}

const DAYS_PER_MONTH: Record<string, number> = { "Daily (Mon–Fri)": 22, "2–4 days a week": 13, Weekly: 4.3 };
const PICKUP_MID: Record<string, number> = { "1": 1, "2–3": 2.5, "4–6": 5, "7–10": 8.5, "More than 10": 12 };

function estimateMonthlyPickups(d: FormData): string {
  const days = DAYS_PER_MONTH[d.frequency];
  const per = PICKUP_MID[d.pickupsPerDay];
  return days && per ? String(Math.round(days * per)) : "";
}

function leadPriority(d: FormData): string {
  if (d.startTiming === "As soon as possible" || d.services.includes("STAT / rush delivery")) return "High";
  if (d.startTiming === "Within 30 days") return "Medium";
  return "Normal";
}

const SUMMARY_LABELS: [string, string][] = [
  ["name", "Name"],
  ["title", "Title"],
  ["organization", "Organization"],
  ["organization_type", "Organization type"],
  ["email", "Email"],
  ["phone", "Phone"],
  ["preferred_contact", "Preferred contact"],
  ["lead_priority", "Lead priority"],
  ["estimate_range", "Estimated monthly"],
  ["services", "Services"],
  ["items_transported", "Items transported"],
  ["pickup_locations", "Pickup locations"],
  ["route_frequency", "Route frequency"],
  ["pickups_per_day", "Pickups per day"],
  ["pickup_time_windows", "Pickup windows"],
  ["estimated_monthly_pickups", "Est. monthly pickups"],
  ["stat_volume", "STAT volume"],
  ["temperature_ranges", "Temperature ranges"],
  ["pickup_area", "Pickup area"],
  ["counties", "Counties"],
  ["after_hours_weekend", "After-hours / weekend"],
  ["start_timing", "Start timing"],
  ["current_provider", "Current provider"],
  ["pain_points", "Pain points"],
  ["chain_of_custody", "Chain of custody"],
  ["pilot_interest", "Pilot interest"],
  ["notes", "Notes"],
  ["estimate_breakdown", "Estimate breakdown"],
  ["reference_id", "Reference"],
  ["submitted_at", "Submitted"]
];

/** Adds ready-to-use email fields so a Zapier email step needs only two inserted values. */
function withEmailFields(p: Record<string, string>): Record<string, string> {
  const summary = SUMMARY_LABELS.filter(([k]) => p[k])
    .map(([k, label]) => `${label}: ${p[k]}`)
    .join("\n");
  const parts = p.name.split(/\s+/).filter(Boolean);
  const primaryService = p.services.split(", ")[0] ?? "";
  return {
    ...p,
    email_subject: `New intake: ${p.organization} — ${p.lead_priority} priority`,
    summary,
    // HubSpot-ready fields
    last_name: parts.length > 1 ? parts.slice(1).join(" ") : "",
    deal_name: `${p.organization} — ${primaryService}${p.services.includes(",") ? " +" : ""}`,
    deal_priority: p.lead_priority === "High" ? "high" : p.lead_priority === "Medium" ? "medium" : "low"
  };
}

function estimateFor(d: FormData): Estimate {
  return estimateMonthly({
    services: d.services,
    frequency: d.frequency,
    pickupsPerDay: d.pickupsPerDay,
    statVolume: d.statVolume,
    afterHours: d.afterHours
  });
}

function rangeText(e: Estimate): string {
  if (e.customOnly) return "Custom quote";
  return e.low === e.high ? `${usd(e.low)}/month` : `${usd(e.low)}–${usd(e.high)}/month`;
}

function toPayload(d: FormData, ref: string): Record<string, string> {
  const est = estimateFor(d);
  const params = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : new URLSearchParams();
  const list = (a: string[]) => a.join(", ");
  const recurring = d.services.includes("Scheduled recurring route");
  return {
    reference_id: ref,
    submitted_at: new Date().toISOString(),
    lead_priority: leadPriority(d),
    estimate_range: rangeText(est),
    estimate_monthly_low: est.customOnly ? "" : String(est.low),
    estimate_monthly_high: est.customOnly ? "" : String(est.high),
    estimate_breakdown: est.lines.join("\n"),
    name: d.name.trim(),
    first_name: d.name.trim().split(/\s+/)[0] ?? "",
    title: d.title.trim(),
    organization: d.organization.trim(),
    organization_type: d.orgType,
    email: d.email.trim(),
    phone: d.phone.trim(),
    preferred_contact: d.contactPref,
    services: list(d.services),
    items_transported: list(d.items),
    pickup_locations: recurring ? d.locations : "",
    route_frequency: recurring ? d.frequency : "",
    pickups_per_day: recurring ? d.pickupsPerDay : "",
    pickup_time_windows: recurring ? list(d.timeWindows) : "",
    estimated_monthly_pickups: recurring ? estimateMonthlyPickups(d) : "",
    stat_volume: d.services.includes("STAT / rush delivery") ? d.statVolume : "",
    temperature_ranges: d.services.includes("Temperature-controlled transport") ? list(d.tempRanges) : "",
    pickup_area: d.pickupArea.trim(),
    counties: list(d.counties),
    after_hours_weekend: d.afterHours,
    start_timing: d.startTiming,
    current_provider: d.currentProvider,
    pain_points: list(d.painPoints),
    chain_of_custody: d.custody,
    pilot_interest: d.pilot,
    notes: d.notes.trim(),
    consent: d.consent ? "Yes" : "No",
    page_url: typeof window !== "undefined" ? window.location.href : "",
    referrer: typeof document !== "undefined" ? document.referrer : "",
    utm_source: params.get("utm_source") ?? "",
    utm_medium: params.get("utm_medium") ?? "",
    utm_campaign: params.get("utm_campaign") ?? ""
  };
}

function emailFallback(payload: Record<string, string>): string {
  const lines = Object.entries(payload)
    .filter(([k, v]) => v && !["page_url", "referrer", "submitted_at"].includes(k))
    .map(([k, v]) => `${k.replace(/_/g, " ")}: ${v}`);
  const subject = `Intake request — ${payload.organization} (${payload.reference_id})`;
  return `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join("\n"))}`;
}

export function makeRef(): string {
  const d = new Date();
  const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `OPG-${stamp}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

/* ------------------------------------------------------------------ */
/* Small field components                                              */
/* ------------------------------------------------------------------ */

export function ChipGroup({
  legend,
  hint,
  name,
  options,
  value,
  multiple = false,
  onChange,
  error
}: {
  legend: string;
  hint?: string;
  name: string;
  options: string[];
  value: string | string[];
  multiple?: boolean;
  onChange: (v: string | string[]) => void;
  error?: string;
}) {
  const selected = Array.isArray(value) ? value : [value];
  return (
    <fieldset className="intake-field" aria-invalid={error ? true : undefined} aria-describedby={error ? `${name}-error` : undefined}>
      <legend className="intake-label">
        {legend}
        {hint ? <span className="intake-hint"> {hint}</span> : null}
      </legend>
      <div className="chip-row">
        {options.map((opt) => {
          const checked = selected.includes(opt);
          return (
            <label key={opt} className="chip">
              <input
                type={multiple ? "checkbox" : "radio"}
                name={name}
                value={opt}
                checked={checked}
                onChange={() => {
                  if (multiple) {
                    const arr = selected.filter(Boolean);
                    onChange(checked ? arr.filter((x) => x !== opt) : [...arr, opt]);
                  } else {
                    onChange(opt);
                  }
                }}
              />
              {checked ? <IconCheck size={13} aria-hidden="true" /> : null}
              {opt}
            </label>
          );
        })}
      </div>
      {error ? (
        <p id={`${name}-error`} className="intake-error">
          {error}
        </p>
      ) : null}
    </fieldset>
  );
}

export function TextField({
  label,
  name,
  value,
  onChange,
  error,
  type = "text",
  autoComplete,
  placeholder,
  optional = false,
  inputMode
}: {
  label: string;
  name: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
  optional?: boolean;
  inputMode?: "text" | "email" | "tel" | "numeric";
}) {
  return (
    <div className="intake-field">
      <label className="intake-label" htmlFor={name}>
        {label}
        {optional ? <span className="intake-hint"> (optional)</span> : null}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        className="intake-input"
        value={value}
        autoComplete={autoComplete}
        placeholder={placeholder}
        inputMode={inputMode}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        onChange={(e) => onChange(e.target.value)}
      />
      {error ? (
        <p id={`${name}-error`} className="intake-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Form                                                                */
/* ------------------------------------------------------------------ */

export function IntakeForm() {
  const [data, setData] = useState<FormData>(EMPTY);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [restored, setRestored] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // Restore an unfinished draft (per-browser convenience only).
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { data?: Partial<FormData>; step?: number };
        if (saved.data) {
          // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore from browser storage
          setData({ ...EMPTY, ...saved.data, consent: false, website: "" });
          setStep(Math.min(Math.max(saved.step ?? 0, 0), STEPS.length - 1));
          setRestored(true);
        }
      }
    } catch {
      /* storage unavailable — start fresh */
    }
  }, []);

  useEffect(() => {
    if (status.kind === "sent") return;
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ data: { ...data, consent: false, website: "" }, step }));
    } catch {
      /* ignore */
    }
  }, [data, step, status.kind]);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step, status.kind]);

  const set = <K extends keyof FormData>(key: K, value: FormData[K]) => {
    setData((d) => ({ ...d, [key]: value }));
    if (errors[key as string]) setErrors((e) => ({ ...e, [key as string]: "" }));
  };

  const next = () => {
    const e = validate(step, data);
    setErrors(e);
    if (Object.values(e).some(Boolean)) return;
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };

  const back = () => {
    setErrors({});
    setStep((s) => Math.max(s - 1, 0));
  };

  const clearDraft = () => {
    try {
      window.localStorage.removeItem(DRAFT_KEY);
    } catch {
      /* ignore */
    }
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (step < STEPS.length - 1) {
      next();
      return;
    }
    const e = validate(step, data);
    setErrors(e);
    if (Object.values(e).some(Boolean)) return;

    const ref = makeRef();
    // Bots fill the hidden field: pretend success, send nothing.
    if (data.website) {
      setStatus({ kind: "sent", ref, viaEmail: false });
      return;
    }

    const payload = withEmailFields(toPayload(data, ref));
    setStatus({ kind: "sending" });

    if (!intakeWebhookUrl) {
      window.location.href = emailFallback(payload);
      clearDraft();
      setStatus({ kind: "sent", ref, viaEmail: true });
      return;
    }

    try {
      // Form-encoded body keeps this a "simple" request (no CORS preflight); Zapier parses each field.
      const res = await fetch(intakeWebhookUrl, { method: "POST", body: new URLSearchParams(payload) });
      // CRM sync is best-effort: the email notification above is what must succeed.
      if (crmWebhookUrl) {
        fetch(crmWebhookUrl, { method: "POST", body: new URLSearchParams(payload), keepalive: true }).catch(() => {});
      }
      if (!res.ok) throw new Error(String(res.status));
      clearDraft();
      setStatus({ kind: "sent", ref, viaEmail: false });
    } catch {
      setStatus({ kind: "error" });
    }
  };

  const firstName = data.name.trim().split(/\s+/)[0];

  if (status.kind === "sent") {
    return (
      <div className="intake-card" role="status">
        <span className="intake-success-icon">
          <IconCheck size={22} aria-hidden="true" />
        </span>
        <h2 ref={headingRef} tabIndex={-1} className="intake-step-title">
          {status.viaEmail ? "Almost done — send the email to finish." : `Thanks${firstName ? `, ${firstName}` : ""}. We have your request.`}
        </h2>
        {status.viaEmail ? (
          <p className="intake-copy">
            Your email app should have opened with your answers filled in. Press send and we&apos;ll take it from there.
          </p>
        ) : null}
        {(() => {
          const est = estimateFor(data);
          return (
            <div className="intake-estimate">
              <p className="intake-estimate-label">Your estimated monthly cost</p>
              <p className="intake-estimate-value">{est.customOnly ? "Custom quote" : rangeText(est)}</p>
              {est.lines.length ? (
                <ul className="intake-estimate-lines">
                  {est.lines.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              ) : null}
              <p className="intake-estimate-note">
                Based on our published starting rates and your answers. Your final quote depends on mileage, timing,
                and handling requirements.
              </p>
            </div>
          );
        })()}
        {!status.viaEmail ? <p className="intake-copy mb-1">Here&apos;s what happens next:</p> : null}
        {!status.viaEmail ? (
          <ol className="intake-next">
            <li>We review your answers and reach out within one business day.</li>
            <li>A 20-minute call to confirm pickup locations, timing, and handling requirements.</li>
            <li>A written proposal — with the option to start on a no-risk 30–60 day pilot route.</li>
          </ol>
        ) : null}
        <p className="intake-ref">
          Reference: <strong>{status.ref}</strong>
        </p>
        <p className="intake-copy">
          Need something today? Call{" "}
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

  const recurring = data.services.includes("Scheduled recurring route");
  const stat = data.services.includes("STAT / rush delivery");
  const temp = data.services.includes("Temperature-controlled transport");
  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <form className="intake-card" onSubmit={submit} noValidate>
      <div className="intake-progress" aria-hidden="true">
        <span style={{ width: `${progress}%` }} />
      </div>
      <p className="intake-step-count">
        Step {step + 1} of {STEPS.length}
      </p>
      <h2 ref={headingRef} tabIndex={-1} className="intake-step-title">
        {STEPS[step]}
      </h2>
      {restored && step === 0 ? (
        <p className="intake-restored">
          We restored your unfinished answers.{" "}
          <button
            type="button"
            className="intake-link"
            onClick={() => {
              setData(EMPTY);
              setRestored(false);
              clearDraft();
            }}
          >
            Start over
          </button>
        </p>
      ) : null}

      {/* Honeypot: hidden from people and assistive tech */}
      <div className="intake-hp" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" value={data.website} onChange={(e) => set("website", e.target.value)} />
      </div>

      {step === 0 ? (
        <div className="intake-grid">
          <TextField label="Your name" name="name" value={data.name} onChange={(v) => set("name", v)} error={errors.name} autoComplete="name" />
          <TextField label="Job title" name="title" value={data.title} onChange={(v) => set("title", v)} autoComplete="organization-title" placeholder="e.g. Lab Manager" optional />
          <div className="intake-span">
            <TextField label="Organization" name="organization" value={data.organization} onChange={(v) => set("organization", v)} error={errors.organization} autoComplete="organization" />
          </div>
          <div className="intake-span">
            <ChipGroup legend="Type of organization" name="orgType" options={ORG_TYPES} value={data.orgType} onChange={(v) => set("orgType", v as string)} error={errors.orgType} />
          </div>
          <TextField label="Work email" name="email" type="email" inputMode="email" value={data.email} onChange={(v) => set("email", v)} error={errors.email} autoComplete="email" />
          <TextField label="Phone" name="phone" type="tel" inputMode="tel" value={data.phone} onChange={(v) => set("phone", v)} error={errors.phone} autoComplete="tel" optional />
          <div className="intake-span">
            <ChipGroup legend="Best way to reach you" name="contactPref" options={CONTACT_PREF} value={data.contactPref} onChange={(v) => set("contactPref", v as string)} />
          </div>
        </div>
      ) : null}

      {step === 1 ? (
        <div>
          <ChipGroup legend="Which services do you need?" hint="Select all that apply." name="services" options={SERVICES} value={data.services} multiple onChange={(v) => set("services", v as string[])} error={errors.services} />
          <ChipGroup legend="What will we be transporting?" hint="Select all that apply." name="items" options={ITEMS} value={data.items} multiple onChange={(v) => set("items", v as string[])} />

          {recurring ? (
            <div className="intake-sub">
              <p className="intake-sub-title">Recurring route details</p>
              <div className="intake-grid">
                <TextField label="Number of pickup locations" name="locations" inputMode="numeric" value={data.locations} onChange={(v) => set("locations", v.replace(/[^\d]/g, ""))} placeholder="e.g. 3" optional />
              </div>
              <ChipGroup legend="How often?" name="frequency" options={FREQUENCIES} value={data.frequency} onChange={(v) => set("frequency", v as string)} />
              <ChipGroup legend="Pickups per day (all locations)" name="pickupsPerDay" options={PICKUPS_PER_DAY} value={data.pickupsPerDay} onChange={(v) => set("pickupsPerDay", v as string)} />
              <ChipGroup legend="Pickup windows" hint="Select all that apply." name="timeWindows" options={TIME_WINDOWS} value={data.timeWindows} multiple onChange={(v) => set("timeWindows", v as string[])} />
            </div>
          ) : null}

          {stat ? (
            <div className="intake-sub">
              <p className="intake-sub-title">STAT / rush details</p>
              <ChipGroup legend="How many STAT deliveries do you expect?" name="statVolume" options={STAT_VOLUME} value={data.statVolume} onChange={(v) => set("statVolume", v as string)} />
            </div>
          ) : null}

          {temp ? (
            <div className="intake-sub">
              <p className="intake-sub-title">Temperature-controlled details</p>
              <ChipGroup legend="Temperature ranges needed" hint="Select all that apply." name="tempRanges" options={TEMP_RANGES} value={data.tempRanges} multiple onChange={(v) => set("tempRanges", v as string[])} />
            </div>
          ) : null}
        </div>
      ) : null}

      {step === 2 ? (
        <div>
          <TextField
            label="Where are pickups?"
            name="pickupArea"
            value={data.pickupArea}
            onChange={(v) => set("pickupArea", v)}
            error={errors.pickupArea}
            placeholder="City or ZIP codes, e.g. Orlando 32806, 32803"
            autoComplete="off"
          />
          <ChipGroup legend="Counties you need covered" hint="Select all that apply." name="counties" options={[...counties.map((c) => `${c} County`), "Outside these counties"]} value={data.counties} multiple onChange={(v) => set("counties", v as string[])} />
          <ChipGroup legend="After-hours or weekend service?" name="afterHours" options={AFTER_HOURS} value={data.afterHours} onChange={(v) => set("afterHours", v as string)} />
          <ChipGroup legend="When would you like to start?" name="startTiming" options={START_TIMING} value={data.startTiming} onChange={(v) => set("startTiming", v as string)} error={errors.startTiming} />
        </div>
      ) : null}

      {step === 3 ? (
        <div>
          <ChipGroup legend="Who handles your deliveries today?" name="currentProvider" options={CURRENT_PROVIDER} value={data.currentProvider} onChange={(v) => set("currentProvider", v as string)} />
          <ChipGroup legend="What's not working today?" hint="Select all that apply." name="painPoints" options={PAIN_POINTS} value={data.painPoints} multiple onChange={(v) => set("painPoints", v as string[])} />
          <ChipGroup legend="Do you need chain-of-custody documentation?" name="custody" options={CUSTODY} value={data.custody} onChange={(v) => set("custody", v as string)} />
          <ChipGroup legend="Interested in a no-risk 30–60 day pilot route?" name="pilot" options={PILOT} value={data.pilot} onChange={(v) => set("pilot", v as string)} />
          <div className="intake-field">
            <label className="intake-label" htmlFor="notes">
              Anything else we should know? <span className="intake-hint">(optional)</span>
            </label>
            <textarea id="notes" name="notes" rows={3} className="intake-input" value={data.notes} onChange={(e) => set("notes", e.target.value)} />
          </div>
          <p className="intake-phi">
            <IconLock size={15} aria-hidden="true" />
            Please don&apos;t include patient names or other patient health information in this form.
          </p>
          <label className="intake-consent">
            <input type="checkbox" checked={data.consent} onChange={(e) => set("consent", e.target.checked)} aria-invalid={errors.consent ? true : undefined} aria-describedby={errors.consent ? "consent-error" : undefined} />
            <span>I agree to be contacted by OP Genesis about this request.</span>
          </label>
          {errors.consent ? (
            <p id="consent-error" className="intake-error">
              {errors.consent}
            </p>
          ) : null}
        </div>
      ) : null}

      {status.kind === "error" ? (
        <div className="intake-alert" role="alert">
          Something went wrong sending your request. Please try again, or{" "}
          <a className="intake-link" href={emailFallback(toPayload(data, makeRef()))}>
            send it by email
          </a>{" "}
          or call{" "}
          <a className="intake-link" href={site.phoneHref}>
            {site.phoneDisplay}
          </a>
          .
        </div>
      ) : null}

      <div className="intake-actions">
        {step > 0 ? (
          <button type="button" className="btn-secondary px-5 py-2.5 text-[14px]" onClick={back}>
            <IconArrowLeft size={16} aria-hidden="true" />
            Back
          </button>
        ) : (
          <span />
        )}
        <button type="submit" className="btn-primary px-6 py-2.5 text-[14px]" disabled={status.kind === "sending"}>
          {step < STEPS.length - 1 ? (
            <>
              Continue
              <IconArrowRight size={16} aria-hidden="true" />
            </>
          ) : status.kind === "sending" ? (
            "Sending…"
          ) : (
            "Submit request"
          )}
        </button>
      </div>
      <p className="intake-footnote">
        <IconPhone size={14} aria-hidden="true" /> Need a STAT pickup right now? Call{" "}
        <a className="intake-link" href={site.phoneHref}>
          {site.phoneDisplay}
        </a>
      </p>
    </form>
  );
}
