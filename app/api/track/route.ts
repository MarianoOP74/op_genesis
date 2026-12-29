import { NextResponse, type NextRequest } from "next/server";
import {
  REFERENCE_RE,
  ZIP_RE,
  normalizeReference,
  type StageKey,
  type TrackError,
  type TrackResult,
  type TrackStage
} from "@/lib/tracking";

// Looks up a delivery in Detrack for the branded tracking page.
// The Detrack API key lives only in the DETRACK_API_KEY environment variable (Vercel project settings),
// so customers never see Detrack and the key never reaches the browser.

export const dynamic = "force-dynamic";

const DETRACK_API = "https://app.detrack.com/api/v2";
/** A driver position older than this is not shown on the map. */
const LOCATION_MAX_AGE_MS = 15 * 60 * 1000;

type DetrackItem = { sku?: string | null; checked?: boolean | null };
type DetrackMilestone = { status?: string | null; pod_at?: string | null; created_at?: string | null };
type DetrackJob = {
  do_number?: string | null;
  type?: string | null;
  status?: string | null;
  primary_job_status?: string | null;
  tracking_status_code?: string | null;
  address?: string | null;
  postal_code?: string | null;
  assign_to?: string | null;
  created_at?: string | null;
  pod_at?: string | null;
  head_to_delivery_at?: string | null;
  arrived_at?: string | null;
  eta_time?: string | null;
  live_eta?: string | null;
  received_by_sent_by?: string | null;
  reason?: string | null;
  items?: DetrackItem[] | null;
  milestones?: DetrackMilestone[] | null;
};
type DetrackVehicle = { name?: string | null; lat?: number | null; lng?: number | null; tracked_at?: string | null };

// Best-effort brake on guessing references: per server instance, per IP.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_LOOKUPS = 30;
const lookups = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (lookups.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  lookups.set(ip, recent);
  if (lookups.size > 5000) lookups.clear();
  return recent.length > MAX_LOOKUPS;
}

function reply(body: TrackResult | TrackError, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

async function detrack<T>(path: string, apiKey: string): Promise<T | null> {
  const res = await fetch(`${DETRACK_API}${path}`, {
    headers: { "X-API-KEY": apiKey, "Content-Type": "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(8000)
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Detrack ${res.status}`);
  const json = (await res.json()) as { data?: T };
  return json.data ?? null;
}

const getJob = (doNumber: string, apiKey: string) =>
  detrack<DetrackJob>(`/dn/jobs/show?do_number=${encodeURIComponent(doNumber)}`, apiKey);

function zipOf(job: DetrackJob | null): string | null {
  if (!job) return null;
  if (job.postal_code && ZIP_RE.test(job.postal_code.trim())) return job.postal_code.trim();
  const zips = (job.address ?? "").match(/\b\d{5}\b/g);
  return zips ? zips[zips.length - 1] : null;
}

const statusOf = (job: DetrackJob | null) =>
  `${job?.primary_job_status ?? job?.status ?? ""} ${job?.tracking_status_code ?? ""}`.toLowerCase();
const isFailed = (job: DetrackJob | null) => !!job && /fail|return|cancel/.test(statusOf(job));
const isDone = (job: DetrackJob | null) => !!job && !isFailed(job) && (/complet/.test(statusOf(job)) || !!job.pod_at);
const scanned = (job: DetrackJob | null) => !!job?.items?.some((item) => item.checked);

function assignedAt(job: DetrackJob | null): string | null {
  const first = job?.milestones?.find((m) => m.status && m.status !== "info_recv");
  return first?.pod_at ?? first?.created_at ?? null;
}

function firstName(value: string | null | undefined): string | null {
  const name = (value ?? "").trim();
  return name ? name.split(/\s+/)[0].slice(0, 30) : null;
}

function buildResult(reference: string, pickup: DetrackJob | null, dropoff: DetrackJob | null): TrackResult {
  const main = dropoff ?? pickup;
  const assignedTo = (dropoff?.assign_to || pickup?.assign_to || "").trim();
  const pickedUp = pickup ? isDone(pickup) : isDone(dropoff) || !!dropoff?.head_to_delivery_at;
  const inTransit = pickedUp || !!dropoff?.head_to_delivery_at;
  const delivered = isDone(dropoff);

  const stages: TrackStage[] = [
    { key: "received", label: "Request received", at: pickup?.created_at ?? main?.created_at ?? null, done: true },
    {
      key: "assigned",
      label: "Driver assigned",
      at: assignedAt(pickup) ?? assignedAt(dropoff),
      done: !!assignedTo || pickedUp
    },
    { key: "picked_up", label: "Picked up", at: pickup?.pod_at ?? null, done: pickedUp },
    { key: "in_transit", label: "On the way to drop-off", at: dropoff?.head_to_delivery_at ?? pickup?.pod_at ?? null, done: inTransit },
    { key: "delivered", label: "Delivered", at: dropoff?.pod_at ?? null, done: delivered }
  ];

  const current: StageKey = [...stages].reverse().find((s) => s.done)?.key ?? "received";
  const headlines: Record<StageKey, string> = {
    received: "Request received. A driver is being assigned.",
    assigned: "Driver assigned and heading to pickup.",
    picked_up: "Picked up.",
    in_transit: "On the way to drop-off.",
    delivered: "Delivered."
  };

  let problem: string | null = null;
  if (isFailed(dropoff) || isFailed(pickup)) {
    const which = isFailed(pickup) ? "pickup" : "delivery";
    problem = `The ${which} could not be completed. Dispatch has been notified and will contact you.`;
  }

  return {
    reference,
    headline: problem ? "Needs attention." : headlines[current],
    stages,
    problem,
    eta: delivered ? null : dropoff?.live_eta ?? dropoff?.eta_time ?? null,
    scannedAtPickup: scanned(pickup),
    scannedAtDropoff: scanned(dropoff),
    signedBy: delivered ? firstName(dropoff?.received_by_sent_by) : null,
    driverLocation: null,
    pickupArea: zipOf(pickup),
    dropoffArea: zipOf(dropoff),
    final: delivered || !!problem,
    updatedAt: new Date().toISOString()
  };
}

async function driverLocation(vehicleName: string, apiKey: string): Promise<TrackResult["driverLocation"]> {
  const vehicles = await detrack<DetrackVehicle[]>("/vehicles", apiKey);
  const vehicle = vehicles?.find((v) => (v.name ?? "").trim().toLowerCase() === vehicleName.toLowerCase());
  if (!vehicle || typeof vehicle.lat !== "number" || typeof vehicle.lng !== "number" || !vehicle.tracked_at) return null;
  if (Date.now() - new Date(vehicle.tracked_at).getTime() > LOCATION_MAX_AGE_MS) return null;
  return { lat: vehicle.lat, lng: vehicle.lng, at: vehicle.tracked_at };
}

export async function GET(request: NextRequest) {
  const apiKey = process.env.DETRACK_API_KEY;
  if (!apiKey) return reply({ error: "Online tracking is not available right now. Please call us." }, 503);

  const ip = (request.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) return reply({ error: "Too many lookups. Please wait a few minutes and try again." }, 429);

  const reference = normalizeReference(request.nextUrl.searchParams.get("ref") ?? "").replace(/-(P|D)$/, "");
  const zip = (request.nextUrl.searchParams.get("zip") ?? "").trim();
  if (!REFERENCE_RE.test(reference) || !ZIP_RE.test(zip)) {
    return reply({ error: "Enter your reference number and the 5-digit drop-off ZIP code." }, 400);
  }

  const notFound = reply(
    { error: "We couldn't find a delivery with that reference and ZIP code. Check both, or call us." },
    404
  );

  try {
    const [pickup, firstDropoff] = await Promise.all([getJob(`${reference}-P`, apiKey), getJob(`${reference}-D`, apiKey)]);
    let dropoff = firstDropoff;
    // Route deliveries may use a single job numbered with the reference itself.
    if (!pickup && !dropoff) dropoff = await getJob(reference, apiKey);
    if (!pickup && !dropoff) return notFound;

    // Only someone who knows the drop-off (or pickup) ZIP sees the delivery. Same answer as "not found".
    if (zip !== zipOf(dropoff) && zip !== zipOf(pickup)) return notFound;

    const result = buildResult(reference, pickup, dropoff);
    const vehicle = (dropoff?.assign_to || pickup?.assign_to || "").trim();
    const underWay = !result.final && result.stages.find((s) => s.key === "assigned")?.done;
    if (vehicle && underWay) {
      result.driverLocation = await driverLocation(vehicle, apiKey).catch(() => null);
    }
    return reply(result);
  } catch {
    return reply({ error: "Tracking is temporarily unavailable. Please try again in a minute, or call us." }, 502);
  }
}
