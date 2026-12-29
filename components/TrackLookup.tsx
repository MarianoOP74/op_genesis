"use client";

import { IconAlertTriangle, IconBarcode, IconCheck, IconMapPin, IconRefresh, IconSignature } from "@tabler/icons-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/lib/content";
import { REFERENCE_RE, ZIP_RE, normalizeReference, type TrackError, type TrackResult } from "@/lib/tracking";

/** How often an open page refreshes a delivery that is still under way. */
const REFRESH_MS = 60_000;

const timeFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  hour: "numeric",
  minute: "2-digit",
  month: "short",
  day: "numeric"
});
const formatTime = (iso: string | null) => (iso ? timeFmt.format(new Date(iso)) : null);

function mapUrl(lat: number, lng: number): string {
  const d = 0.02;
  const bbox = [lng - d, lat - d, lng + d, lat + d].map((n) => n.toFixed(5)).join(",");
  return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat.toFixed(5)},${lng.toFixed(5)}`;
}

export function TrackLookup() {
  const [reference, setReference] = useState("");
  const [zip, setZip] = useState("");
  const [result, setResult] = useState<TrackResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const query = useRef<{ reference: string; zip: string } | null>(null);

  const lookup = useCallback(async (ref: string, z: string, quiet = false) => {
    if (!quiet) {
      setLoading(true);
      setError(null);
    }
    try {
      const res = await fetch(`/api/track/?ref=${encodeURIComponent(ref)}&zip=${encodeURIComponent(z)}`, {
        cache: "no-store"
      });
      const body = (await res.json()) as TrackResult | TrackError;
      if ("error" in body) {
        if (!quiet) {
          setResult(null);
          setError(body.error);
        }
        return;
      }
      query.current = { reference: ref, zip: z };
      setResult(body);
      setError(null);
    } catch {
      if (!quiet) setError("We couldn't reach tracking just now. Please try again, or call us.");
    } finally {
      if (!quiet) setLoading(false);
    }
  }, []);

  // A link like /track/?ref=STAT-20261229-I771 fills in the reference.
  // (Read after the first render: the page is prerendered, so the query string isn't known on the server.)
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const ref = normalizeReference(params.get("ref") ?? "");
      const z = (params.get("zip") ?? "").trim();
      if (ref) setReference(ref);
      if (ZIP_RE.test(z)) setZip(z);
      if (REFERENCE_RE.test(ref) && ZIP_RE.test(z)) void lookup(ref, z);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [lookup]);

  // Keep a delivery that is under way up to date while the page is open.
  useEffect(() => {
    if (!result || result.final) return;
    const timer = window.setInterval(() => {
      if (query.current && document.visibilityState === "visible") {
        void lookup(query.current.reference, query.current.zip, true);
      }
    }, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [result, lookup]);

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const ref = normalizeReference(reference);
    const z = zip.trim();
    if (!REFERENCE_RE.test(ref) || !ZIP_RE.test(z)) {
      setResult(null);
      setError("Enter your reference number (for example STAT-20261229-AB12) and the 5-digit drop-off ZIP code.");
      return;
    }
    void lookup(ref, z);
  };

  return (
    <div>
      <form onSubmit={submit} noValidate>
        <div className="flex gap-3 max-sm:flex-col">
          <div className="flex-1">
            <label className="intake-label" htmlFor="tracking-ref">
              Reference number
            </label>
            <input
              id="tracking-ref"
              name="ref"
              className="intake-input mt-2 w-full"
              placeholder="STAT-20261229-AB12"
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              value={reference}
              onChange={(e) => setReference(e.target.value)}
            />
          </div>
          <div className="w-[170px] max-sm:w-full">
            <label className="intake-label" htmlFor="tracking-zip">
              Drop-off ZIP code
            </label>
            <input
              id="tracking-zip"
              name="zip"
              className="intake-input mt-2 w-full"
              placeholder="32801"
              inputMode="numeric"
              autoComplete="off"
              maxLength={5}
              value={zip}
              onChange={(e) => setZip(e.target.value.replace(/\D/g, ""))}
            />
          </div>
          <div className="flex items-end">
            <button type="submit" className="btn-primary px-5 py-3 text-[15px] max-sm:w-full" disabled={loading}>
              <IconMapPin size={18} aria-hidden="true" /> {loading ? "Checking…" : "Track"}
            </button>
          </div>
        </div>
      </form>

      {error ? (
        <p className="intake-copy mt-4" role="alert">
          {error}{" "}
          <a className="intake-link" href={site.phoneHref}>
            {site.phoneDisplay}
          </a>
        </p>
      ) : null}

      {result ? <TrackDetails result={result} /> : null}
    </div>
  );
}

function TrackDetails({ result }: { result: TrackResult }) {
  return (
    <div className="mt-6 border-t border-[var(--op-gray-border)] pt-6" aria-live="polite">
      <p className="text-[13px] font-semibold uppercase tracking-wide text-[var(--op-teal)]">{result.reference}</p>
      <h2 className="mt-1 text-[22px] font-semibold text-[var(--op-navy)]">{result.headline}</h2>
      {result.pickupArea || result.dropoffArea ? (
        <p className="mt-1 text-[14px] text-[var(--op-gray-text)]">
          {result.pickupArea ?? "Pickup"} → {result.dropoffArea ?? "Drop-off"}
        </p>
      ) : null}
      {result.eta ? (
        <p className="mt-2 text-[15px] text-[var(--op-navy)]">
          Estimated arrival: <strong>{formatTime(result.eta)}</strong>
        </p>
      ) : null}

      {result.problem ? (
        <p className="mt-4 flex items-start gap-2 rounded-lg bg-[#fff4e5] p-3 text-[14px] text-[#8a4b00]" role="alert">
          <IconAlertTriangle size={18} className="mt-[2px] shrink-0" aria-hidden="true" />
          <span>
            {result.problem} Questions? Call{" "}
            <a className="underline" href={site.phoneHref}>
              {site.phoneDisplay}
            </a>
            .
          </span>
        </p>
      ) : null}

      <ol className="mt-6 space-y-4">
        {result.stages.map((stage) => (
          <li key={stage.key} className="flex items-start gap-3">
            <span
              className={`mt-[2px] flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                stage.done ? "bg-[var(--op-teal)] text-white" : "border-2 border-[var(--op-gray-border)] bg-white"
              }`}
              aria-hidden="true"
            >
              {stage.done ? <IconCheck size={14} stroke={3} /> : null}
            </span>
            <div>
              <p className={`text-[15px] ${stage.done ? "font-semibold text-[var(--op-navy)]" : "text-[var(--op-gray-text)]"}`}>
                {stage.label}
                <span className="sr-only">{stage.done ? " (done)" : " (not yet)"}</span>
              </p>
              {stage.done && stage.at ? <p className="text-[13px] text-[var(--op-gray-text)]">{formatTime(stage.at)}</p> : null}
              {stage.key === "picked_up" && result.scannedAtPickup ? (
                <p className="mt-1 flex items-center gap-1 text-[13px] text-[var(--op-green-text)]">
                  <IconBarcode size={15} aria-hidden="true" /> Barcode scanned at pickup
                </p>
              ) : null}
              {stage.key === "delivered" && stage.done ? (
                <>
                  {result.scannedAtDropoff ? (
                    <p className="mt-1 flex items-center gap-1 text-[13px] text-[var(--op-green-text)]">
                      <IconBarcode size={15} aria-hidden="true" /> Barcode scanned at drop-off
                    </p>
                  ) : null}
                  {result.signedBy ? (
                    <p className="mt-1 flex items-center gap-1 text-[13px] text-[var(--op-green-text)]">
                      <IconSignature size={15} aria-hidden="true" /> Signed for by {result.signedBy}
                    </p>
                  ) : null}
                </>
              ) : null}
            </div>
          </li>
        ))}
      </ol>

      {result.driverLocation ? (
        <div className="mt-6">
          <p className="text-[14px] font-semibold text-[var(--op-navy)]">
            Driver location <span className="font-normal text-[var(--op-gray-text)]">as of {formatTime(result.driverLocation.at)}</span>
          </p>
          <iframe
            title="Driver location map"
            className="mt-2 h-[280px] w-full rounded-lg border border-[var(--op-gray-border)]"
            src={mapUrl(result.driverLocation.lat, result.driverLocation.lng)}
            loading="lazy"
            referrerPolicy="no-referrer"
          />
        </div>
      ) : null}

      <p className="mt-6 flex items-center gap-1 text-[12px] text-[var(--op-gray-text)]">
        <IconRefresh size={13} aria-hidden="true" />
        {result.final ? "Final status." : "Updates automatically every minute."} Last checked {formatTime(result.updatedAt)}.
      </p>
    </div>
  );
}
