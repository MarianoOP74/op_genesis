import type { Metadata } from "next";
import { IconBarcode, IconCamera, IconClockHour4, IconMail, IconMapPin, IconSignature } from "@tabler/icons-react";
import { TrackLookup } from "@/components/TrackLookup";
import { site } from "@/lib/content";

export const metadata: Metadata = {
  title: "Track a Delivery — OP Genesis",
  description:
    "Follow your OP Genesis pickup or delivery live: driver location, ETA, and proof of delivery with signature, photo, and barcode scan.",
  alternates: { canonical: "/track/" },
  // Unlisted: shown inside the LaunchBay client portal (embedded), not linked from the public site.
  robots: { index: false }
};

const steps = [
  { icon: IconBarcode, title: "Scanned at pickup", text: "Every item is scanned with a time stamp and GPS location when the driver collects it." },
  { icon: IconMapPin, title: "Live on the map", text: "Watch the driver's location and ETA update in real time." },
  { icon: IconSignature, title: "Signed at drop-off", text: "The receiver signs, and the item is scanned again at handoff." },
  { icon: IconCamera, title: "Proof of delivery", text: "Photo, signature, and time are recorded for your chain-of-custody file." }
];

export default function TrackPage() {
  return (
    <>
      <main id="main" className="min-h-screen bg-[var(--op-gray-bg)] px-6 py-8 max-md:px-4 max-md:py-6">
        <div className="mx-auto max-w-[960px]">
          <p className="section-label">Live tracking</p>
          <h1 className="section-title">Track a delivery.</h1>
          <p className="body-copy mt-3 max-w-[620px]">
            Enter the reference number from your confirmation and the ZIP code where the delivery is going. You&apos;ll
            see each step as it happens, your driver on the map while they&apos;re on the way, and proof of delivery.
          </p>

          <section className="portal-card mt-8">
            <TrackLookup />
          </section>

          <div className="mt-5 grid grid-cols-4 gap-5 max-lg:grid-cols-2 max-sm:grid-cols-1">
            {steps.map(({ icon: Icon, title, text }) => (
              <section key={title} className="portal-card portal-card-plain">
                <span className="portal-card-icon portal-card-icon-teal">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <h2 className="portal-card-title">{title}</h2>
                <p className="portal-card-body">{text}</p>
              </section>
            ))}
          </div>

          <section className="portal-card portal-card-plain mt-5">
            <h2 className="portal-card-title">
              <IconClockHour4 size={18} className="mr-1 inline text-[var(--op-teal)]" aria-hidden="true" />
              Can&apos;t find your reference number?
            </h2>
            <p className="portal-card-body">
              It&apos;s in your confirmation email and starts with STAT-. Can&apos;t find it? Call or email us and
              we&apos;ll look it up.
            </p>
            <div className="mt-2 flex flex-wrap gap-4 text-[14px]">
              <a className="portal-help-link" href={site.phoneHref}>
                {site.phoneDisplay}
              </a>
              <a className="portal-help-link" href={`mailto:${site.email}?subject=${encodeURIComponent("Tracking help")}`}>
                <IconMail size={16} aria-hidden="true" /> {site.email}
              </a>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
