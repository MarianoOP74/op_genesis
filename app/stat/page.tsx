import type { Metadata } from "next";
import { IconClock, IconPhone, IconRoute } from "@tabler/icons-react";
import { StatRequestForm } from "@/components/StatRequestForm";
import { Footer, Navigation } from "@/components/SiteChrome";
import { site } from "@/lib/content";
import { rates, usd } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Request a STAT Pickup — OP Genesis Medical Courier, Orlando FL",
  description:
    "Request a STAT medical courier pickup in Central Florida in under a minute. Specimens, medication, and supplies, priced from $75 by distance.",
  alternates: { canonical: "/stat/" }
};

export default function StatPage() {
  return (
    <>
      <Navigation />
      <main id="main" className="bg-[var(--op-gray-bg)] px-6 py-14 max-md:px-4 max-md:py-10">
        <div className="mx-auto grid max-w-[1100px] grid-cols-[minmax(0,340px)_minmax(0,1fr)] items-start gap-12 max-lg:grid-cols-1 max-lg:gap-8">
          <div className="lg:sticky lg:top-24">
            <p className="section-label">STAT pickup</p>
            <h1 className="section-title">Need it moved now?</h1>
            <p className="body-copy mt-4">
              Send the pickup and drop-off and we&apos;ll call you back to confirm. For anything needed within the
              hour, calling is fastest.
            </p>
            <a className="btn-primary mt-6 px-5 py-2.5 text-[15px]" href={site.phoneHref}>
              <IconPhone size={16} aria-hidden="true" /> Call {site.phoneDisplay}
            </a>
            <ul className="mt-8 space-y-5">
              <li className="flex gap-3">
                <span className="intake-expect-icon">
                  <IconRoute size={18} aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-[14px] font-medium text-[var(--op-navy)]">Priced by distance</span>
                  <span className="block text-[13px] leading-[1.6] text-[var(--op-gray-text)]">
                    {rates.stat.map((b) => `${b.label} ${usd(b.price)}`).join(" · ")}
                  </span>
                </span>
              </li>
              <li className="flex gap-3">
                <span className="intake-expect-icon">
                  <IconClock size={18} aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-[14px] font-medium text-[var(--op-navy)]">After hours</span>
                  <span className="block text-[13px] leading-[1.6] text-[var(--op-gray-text)]">
                    Outside 7am–7pm weekdays: +{rates.afterHours.percent}% or {usd(rates.afterHours.minimum)},
                    whichever is greater. Temperature-controlled +{usd(rates.temperature.perDelivery)}.
                  </span>
                </span>
              </li>
            </ul>
          </div>
          <StatRequestForm />
        </div>
      </main>
      <Footer />
    </>
  );
}
