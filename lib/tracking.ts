// Shapes shared by the /api/track route and the tracking page.
// The API returns only what a customer needs to follow a delivery: no addresses,
// contact details, notes or item descriptions (which could hold patient information).

export type StageKey = "received" | "assigned" | "picked_up" | "in_transit" | "delivered";

export type TrackStage = {
  key: StageKey;
  label: string;
  /** ISO time the stage was reached, when known. */
  at: string | null;
  done: boolean;
};

export type TrackResult = {
  reference: string;
  /** Short headline, e.g. "On the way to drop-off". */
  headline: string;
  stages: TrackStage[];
  /** Set when a pickup or delivery attempt failed. */
  problem: string | null;
  /** Estimated arrival at the drop-off, when Detrack has one. */
  eta: string | null;
  /** Whether the item barcode was scanned at pickup and at drop-off. */
  scannedAtPickup: boolean;
  scannedAtDropoff: boolean;
  /** First name or name the receiver signed with. */
  signedBy: string | null;
  /** Driver's last GPS position, only while the delivery is under way and the fix is recent. */
  driverLocation: { lat: number; lng: number; at: string } | null;
  pickupArea: string | null;
  dropoffArea: string | null;
  /** True once the delivery is completed or cancelled: the page stops refreshing. */
  final: boolean;
  updatedAt: string;
};

export type TrackError = { error: string };

/** Reference numbers look like STAT-20261229-I771 (letters, digits and dashes). */
export const REFERENCE_RE = /^[A-Z0-9][A-Z0-9-]{3,40}$/;
export const ZIP_RE = /^\d{5}$/;

export function normalizeReference(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, "");
}
