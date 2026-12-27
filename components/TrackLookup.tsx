"use client";

import { IconMapPin } from "@tabler/icons-react";
import { useState } from "react";
import { site } from "@/lib/content";

/** Hosts that serve Detrack live-tracking pages. */
const TRACKING_HOSTS = ["trk.la", "app.detrack.com", "detrack.com"];

function trackingUrl(value: string): string | null {
  const raw = value.trim();
  if (!raw) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
    const host = url.hostname.toLowerCase();
    return TRACKING_HOSTS.some((h) => host === h || host.endsWith(`.${h}`)) ? url.toString() : null;
  } catch {
    return null;
  }
}

export function TrackLookup() {
  const [value, setValue] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const submit = (ev: React.FormEvent) => {
    ev.preventDefault();
    const url = trackingUrl(value);
    if (url) {
      window.location.assign(url);
      return;
    }
    const ref = value.trim().toUpperCase();
    setNotice(
      ref
        ? `${ref}: your live tracking link is sent by text and email when your pickup is dispatched. Can't find it? Call us and we'll send it again.`
        : "Paste the tracking link from your text or email."
    );
  };

  return (
    <form onSubmit={submit} noValidate>
      <label className="intake-label" htmlFor="tracking">
        Tracking link or reference number
      </label>
      <div className="mt-2 flex gap-2 max-sm:flex-col">
        <input
          id="tracking"
          name="tracking"
          className="intake-input flex-1"
          placeholder="https://trk.la/… or STAT-…"
          autoComplete="off"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setNotice(null);
          }}
        />
        <button type="submit" className="btn-primary px-5 py-3 text-[15px]">
          <IconMapPin size={18} aria-hidden="true" /> Track
        </button>
      </div>
      {notice ? (
        <p className="intake-copy mt-3" role="status">
          {notice}{" "}
          <a className="intake-link" href={site.phoneHref}>
            {site.phoneDisplay}
          </a>
        </p>
      ) : null}
    </form>
  );
}
