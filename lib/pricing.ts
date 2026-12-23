// Starting rates — edit here and both the Pricing section and the intake estimate update.
// Benchmarked against published Orlando-area and national medical courier pricing (Dec 2026).

export const rates = {
  recurring: {
    monthlyMinimum: 750, // daily Mon–Fri pickup at one location
    includedStops: 22,
    extraStopLow: 18,
    extraStopHigh: 25
  },
  stat: [
    { label: "0–15 miles", price: 75 },
    { label: "16–40 miles", price: 125 },
    { label: "41–80 miles", price: 195 }
  ],
  temperature: {
    perDelivery: 25,
    dedicatedMonthlyMinimum: 950
  },
  afterHours: {
    percent: 25,
    minimum: 30,
    window: "outside 7am–7pm on weekdays"
  },
  dedicated: {
    monthlyLow: 1800,
    monthlyHigh: 4000
  }
} as const;

const round10 = (n: number) => Math.round(n / 10) * 10;

export const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

/* ------------------------------------------------------------------ */
/* Intake estimate                                                     */
/* ------------------------------------------------------------------ */

export type EstimateInput = {
  services: string[];
  frequency: string;
  pickupsPerDay: string;
  statVolume: string;
  afterHours: string;
};

export type Estimate = {
  low: number;
  high: number;
  lines: string[];
  customOnly: boolean; // true when nothing could be priced from the answers
};

const DAYS_PER_MONTH: Record<string, number> = { "Daily (Mon–Fri)": 22, "2–4 days a week": 13, Weekly: 4.3 };
const PICKUPS: Record<string, [number, number]> = {
  "1": [1, 1],
  "2–3": [2, 3],
  "4–6": [4, 6],
  "7–10": [7, 10],
  "More than 10": [11, 15]
};
// STAT runs per month for each answer
const STAT_PER_MONTH: Record<string, [number, number]> = {
  Occasionally: [1, 4],
  "1–5 a week": [4, 22],
  "6–20 a week": [26, 86],
  "More than 20 a week": [86, 130]
};

export function estimateMonthly(input: EstimateInput): Estimate {
  const { services } = input;
  let low = 0;
  let high = 0;
  const lines: string[] = [];
  let deliveriesLow = 0;
  let deliveriesHigh = 0;

  if (services.includes("Scheduled recurring route")) {
    const days = DAYS_PER_MONTH[input.frequency];
    const per = PICKUPS[input.pickupsPerDay];
    const r = rates.recurring;
    if (days && per) {
      const stopsLow = Math.round(days * per[0]);
      const stopsHigh = Math.round(days * per[1]);
      const lo = round10(r.monthlyMinimum + Math.max(0, stopsLow - r.includedStops) * r.extraStopLow);
      const hi = round10(r.monthlyMinimum + Math.max(0, stopsHigh - r.includedStops) * r.extraStopHigh);
      low += lo;
      high += hi;
      deliveriesLow += stopsLow;
      deliveriesHigh += stopsHigh;
      lines.push(
        `Recurring route (~${stopsLow === stopsHigh ? stopsLow : `${stopsLow}–${stopsHigh}`} stops/month): ${usd(lo)}–${usd(hi)}`
      );
    } else {
      low += r.monthlyMinimum;
      high += r.monthlyMinimum;
      lines.push(`Recurring route: from ${usd(r.monthlyMinimum)} (volume to be confirmed)`);
    }
  }

  if (services.includes("STAT / rush delivery")) {
    const range = STAT_PER_MONTH[input.statVolume];
    const cheapest = rates.stat[0].price;
    const mid = rates.stat[1].price;
    if (range) {
      const lo = range[0] * cheapest;
      const hi = range[1] * cheapest;
      low += lo;
      high += hi;
      deliveriesLow += range[0];
      deliveriesHigh += range[1];
      lines.push(
        `STAT (~${range[0]}–${range[1]} runs/month within 15 miles): ${usd(lo)}–${usd(hi)} (${usd(mid)}+ for longer runs)`
      );
    } else {
      lines.push(`STAT: ${usd(cheapest)}–${usd(rates.stat[2].price)} per run, by distance`);
    }
  }

  if (services.includes("Temperature-controlled transport")) {
    const t = rates.temperature;
    if (deliveriesHigh > 0) {
      const lo = deliveriesLow * t.perDelivery;
      const hi = deliveriesHigh * t.perDelivery;
      low += lo;
      high += hi;
      lines.push(`Temperature-controlled (+${usd(t.perDelivery)}/delivery): ${usd(lo)}–${usd(hi)}`);
    } else {
      lines.push(`Temperature-controlled: +${usd(t.perDelivery)}/delivery, or dedicated cold-chain route from ${usd(t.dedicatedMonthlyMinimum)}/month`);
    }
  }

  if (services.includes("Dedicated multi-stop route")) {
    const d = rates.dedicated;
    low += d.monthlyLow;
    high += d.monthlyHigh;
    lines.push(`Dedicated multi-stop route: ${usd(d.monthlyLow)}–${usd(d.monthlyHigh)}+ (custom scoped)`);
  }

  if (input.afterHours && input.afterHours !== "Not needed" && high > 0) {
    const extra = high * (rates.afterHours.percent / 100);
    high += extra;
    lines.push(`After-hours / weekend work: up to +${rates.afterHours.percent}% on those deliveries`);
  }

  const customOnly = high === 0;
  if (services.some((s) => ["Lab-to-lab transfer", "Medical supply distribution"].includes(s))) {
    lines.push("Lab-to-lab and supply distribution: quoted by route and volume");
  }

  return { low: round10(low), high: round10(high), lines, customOnly };
}
