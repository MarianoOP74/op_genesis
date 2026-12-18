import type { Metadata } from "next";
import { IconClipboardCheck, IconClock, IconRoute } from "@tabler/icons-react";
import { IntakeForm } from "@/components/IntakeForm";
import { Footer, Navigation } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Request a Demo — OP Genesis Medical Courier, Orlando FL",
  description:
    "Tell us about your pickups, volume, and handling requirements in about two minutes. We respond within one business day with next steps and a pilot route option.",
  alternates: { canonical: "/intake/" }
};

const expectations = [
  { icon: IconClock, title: "About 2 minutes", body: "Mostly one-tap answers. Questions only appear when they apply to you." },
  {
    icon: IconClipboardCheck,
    title: "A proposal that fits",
    body: "Your answers cover what we need to scope routes, timing, and handling — so the first call is short."
  },
  {
    icon: IconRoute,
    title: "Start with a pilot",
    body: "Try us on a no-risk 30–60 day pilot route with tracked on-time and chain-of-custody results."
  }
];

export default function IntakePage() {
  return (
    <>
      <Navigation />
      <main id="main" className="bg-[var(--op-gray-bg)] px-6 py-14 max-md:px-4 max-md:py-10">
        <div className="mx-auto grid max-w-[1100px] grid-cols-[minmax(0,340px)_minmax(0,1fr)] items-start gap-12 max-lg:grid-cols-1 max-lg:gap-8">
          <div className="lg:sticky lg:top-24">
            <p className="section-label">Request a demo</p>
            <h1 className="section-title">Tell us about your deliveries.</h1>
            <p className="body-copy mt-4">
              Share your pickup locations, volume, and handling needs. We&apos;ll follow up within one business day.
            </p>
            <ul className="mt-8 space-y-5 max-lg:hidden">
              {expectations.map(({ icon: Icon, title, body }) => (
                <li key={title} className="flex gap-3">
                  <span className="intake-expect-icon">
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-[14px] font-medium text-[var(--op-navy)]">{title}</span>
                    <span className="block text-[13px] leading-[1.6] text-[var(--op-gray-text)]">{body}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <IntakeForm />
        </div>
      </main>
      <Footer />
    </>
  );
}
