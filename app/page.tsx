import Link from "next/link";
import {
  IconBuildingHospital,
  IconChartBar,
  IconCheck,
  IconChevronDown,
  IconClipboardCheck,
  IconClock,
  IconLock,
  IconMapPin,
  IconPill,
  IconRefresh,
  IconShieldCheck,
  IconTemperature,
  IconTestPipe,
  IconTruckDelivery,
  IconUrgent
} from "@tabler/icons-react";
import { MobileSection } from "@/components/MobileSection";
import { Photo } from "@/components/Photo";
import { Emblem, Footer, Navigation, intakeHref, statHref } from "@/components/SiteChrome";
import { counties, faqs } from "@/lib/content";
import { rates, usd } from "@/lib/pricing";

// Service commitments included with every contract (not performance results).
const stats = [
  { value: "Every route", label: "GPS-tracked" },
  { value: "Every delivery", label: "Electronic chain of custody" },
  { value: "Every month", label: "Performance report included" },
  { value: "30–60 days", label: "No-risk pilot route" }
];

const trustPills = [
  "GPS-Tracked Routes",
  "Electronic Chain of Custody",
  "Digital Proof of Delivery",
  "Monthly Performance Reports"
];

const pillars = [
  {
    icon: IconMapPin,
    title: "Live Route Visibility",
    body: "Every pickup is GPS-tracked from collection to delivery, with ETA updates shared with your team."
  },
  {
    icon: IconRefresh,
    title: "Proactive Dispatch",
    body: "Routes are optimized daily and monitored throughout the day, so delays are caught early and you hear about them from us first."
  },
  {
    icon: IconChartBar,
    title: "Monthly Intelligence Reports",
    body: "On-time rate, delivery times, STAT performance, and route recommendations — included with every recurring contract."
  }
];

// Illustrative sample only — shows the report format, not real client results.
const reportRows = [
  ["Total deliveries", "Tracked"],
  ["On-time rate", "Tracked"],
  ["Average pickup-to-delivery time", "Tracked"],
  ["STAT deliveries", "Tracked"],
  ["Chain-of-custody records complete", "Tracked"],
  ["Average STAT response time", "Tracked"],
  ["Route recommendations", "Included"]
];

const services = [
  { icon: IconTestPipe, label: "Specimen Transport" },
  { icon: IconPill, label: "Pharmacy Delivery" },
  { icon: IconUrgent, label: "STAT & Emergency Courier" },
  { icon: IconTruckDelivery, label: "Medical Supply Distribution" },
  { icon: IconBuildingHospital, label: "Lab-to-Lab Transfer" },
  { icon: IconTemperature, label: "Temperature-Controlled Transport" },
  { icon: IconLock, label: "Electronic Chain of Custody" },
  { icon: IconClipboardCheck, label: "Monthly Performance Reporting" }
];

function HeroVisual() {
  return (
    <div className="hero-visual hero-photo-card">
      <Photo
        name="hero-image"
        widths={[640, 1024, 1600]}
        sizes="(max-width: 1023px) 100vw, 420px"
        alt="Medical courier collecting a secure specimen package outside a healthcare facility"
        width={1672}
        height={941}
        className="section-photo"
        priority
      />
      <div className="hero-live-badge" aria-hidden="true">
        <span className="live-dot" />
        GPS-tracked route
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section id="top" className="hero-section bg-white px-6 py-20 max-md:py-16">
      <div className="hero-shell mx-auto grid max-w-[1100px] grid-cols-[minmax(0,1fr)_420px] items-center gap-16 max-lg:grid-cols-1">
        <div className="hero-copy">
          <p className="mb-4 text-[12px] font-medium uppercase tracking-[0.1em] text-[var(--op-teal)]">
            Medical Courier Services — Orlando, FL
          </p>
          <h1 className="mb-2 max-w-[580px] text-[34px] font-medium leading-tight text-[var(--op-navy)] max-md:text-[27px]">
            Know where every specimen is. Every time.
          </h1>
          <h2 className="mb-5 text-xl font-medium text-[var(--op-navy)] opacity-75">
            Medical courier service built on visibility and documentation.
          </h2>
          <p className="mb-7 max-w-[560px] text-base leading-[1.7] text-[var(--op-gray-text)]">
            OP Genesis offers GPS-tracked medical courier service with electronic chain of custody for hospitals,
            laboratories, pharmacies, and home health agencies across Orlando and central Florida — plus a monthly
            performance report that shows exactly how every delivery went.
          </p>
          <div className="hero-actions mb-8 flex flex-wrap gap-3">
            <Link className="btn-primary px-6 py-3 text-[15px]" href={intakeHref}>
              Request a Demo
            </Link>
            <a className="btn-secondary px-6 py-3 text-[15px]" href="#how-it-works">
              See How It Works
            </a>
          </div>
          <div className="trust-list flex flex-wrap gap-[10px] border-t border-[var(--op-gray-border)] pt-8">
            {trustPills.map((pill) => (
              <span key={pill} className="trust-pill">
                <span className="trust-check">
                  <IconCheck size={11} aria-hidden="true" />
                </span>
                {pill}
              </span>
            ))}
          </div>
        </div>
        <HeroVisual />
      </div>
    </section>
  );
}

function StatsBar() {
  return (
    <section className="border-y border-[var(--op-gray-border)] bg-white">
      <div className="mx-auto grid max-w-[1100px] grid-cols-4 max-md:grid-cols-2">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className={`stat-item px-6 py-7 text-center ${
              index !== stats.length - 1 ? "border-r border-[var(--op-gray-border)]" : ""
            } ${index === 1 ? "max-md:border-r-0" : ""} ${
              index < 2 ? "max-md:border-b max-md:border-[var(--op-gray-border)]" : ""
            }`}
          >
            <p className="mb-1 text-[26px] font-medium leading-tight text-[var(--op-navy)] max-md:text-[19px]">{stat.value}</p>
            <p className="m-0 text-xs text-[var(--op-gray-text)]">{stat.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function ChainOfCustodyCard() {
  const steps = ["Pickup scanned", "Driver verified", "Recipient sign-off"];

  return (
    <div className="visual-card">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="micro-label">Chain of custody · Example</p>
          <p className="mt-1 text-[15px] font-medium text-[var(--op-navy)]">Specimen #A1742</p>
        </div>
        <IconShieldCheck size={22} className="text-[var(--op-green-text)]" />
      </div>
      <div className="space-y-4">
        {steps.map((step, index) => (
          <div key={step} className="timeline-row">
            <span className="timeline-dot">
              <IconCheck size={12} />
            </span>
            <div>
              <p className="m-0 text-[13px] font-medium text-[var(--op-navy)]">{step}</p>
              <p className="m-0 text-xs text-[var(--op-gray-text)]">
                {index === 0 ? "1:42 PM" : index === 1 ? "1:46 PM" : "2:16 PM"}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function Problem() {
  return (
    <section className="section-shell bg-[var(--op-gray-bg)]">
      <div className="content-shell grid grid-cols-[minmax(0,0.95fr)_360px] items-center gap-14 max-lg:grid-cols-1">
        <div>
          <p className="section-label">Where medical courier service breaks down</p>
          <h2 className="section-title max-w-[620px]">Your specimen is somewhere on I-4. Nobody knows exactly where.</h2>
          <div className="body-copy mt-6 max-w-[680px] space-y-4">
            <p>
              Many medical couriers still rely on phone calls and manual dispatch. When a driver hits traffic, a lab tech
              calls dispatch, dispatch calls the driver, and everyone waits.
            </p>
            <p>
              For time-sensitive specimens, STAT medications, and critical medical supplies — that&apos;s not a logistics
              problem. That&apos;s a patient care problem.
            </p>
            <p>There&apos;s a better way to run healthcare logistics in Orlando.</p>
          </div>
        </div>
        <ChainOfCustodyCard />
      </div>
    </section>
  );
}

function Solution() {
  return (
    <section id="how-it-works" className="section-shell scroll-mt-16 bg-white">
      <div className="content-shell grid grid-cols-2 items-start gap-12 max-md:flex max-md:flex-col-reverse">
        <div>
          <p className="section-label">The OP Genesis way</p>
          <h2 className="section-title">You hear about a delay from us — before you have to ask.</h2>
          <div className="body-copy mt-6 max-w-[560px] space-y-4">
            <p>
              Every route is GPS-tracked and monitored by dispatch throughout the day. When traffic or a delay puts a
              pickup at risk, we re-route and send your designated contact an update with a new ETA.
            </p>
            <p>No phone trees. No chasing the driver. No wondering where your specimen is.</p>
          </div>
        </div>
        <div>
          <div className="solution-photo-card">
            <Photo
              name="section2-the-solution"
              widths={[640, 1024]}
              sizes="(max-width: 767px) 100vw, 530px"
              alt="Courier using route tracking inside a delivery vehicle"
              width={1448}
              height={1086}
              className="section-photo"
            />
          </div>
          <div className="visual-card solution-overlay-card">
            <div className="mb-3.5 flex items-center justify-between gap-4">
              <p className="m-0 text-[13px] font-medium text-[var(--op-navy)]">Example update</p>
              <span className="status-pill">Proactive alert</span>
            </div>
            <p className="mb-2.5 text-[13px] leading-[1.6] text-[var(--op-gray-text)]">
              Your 2:00 PM specimen pickup is delayed by traffic on I-4. Your driver has been
              re-routed and is en route.
            </p>
            <p className="mb-3.5 text-sm font-medium text-[var(--op-navy)]">New ETA: 2:16 PM</p>
            <div className="flex items-center gap-1.5 border-t border-[var(--op-gray-border)] pt-3 text-xs text-[var(--op-gray-text)]">
              <IconClock size={13} />
              No action required.
            </div>
          </div>
          <p className="mt-3 text-[13px] italic text-[var(--op-gray-text)]">
            Illustrative example of the updates clients receive.
          </p>
        </div>
      </div>
    </section>
  );
}

function Pillars() {
  return (
    <section id="solutions" className="section-shell scroll-mt-16 bg-[var(--op-gray-bg)]">
      <div className="content-shell">
        <div className="section-heading-row">
          <div>
            <p className="section-label">What sets us apart</p>
            <h2 className="section-title">Built differently from the ground up.</h2>
          </div>
          <p className="heading-sidecopy">
            A logistics partner built around visibility, proactive communication, and monthly operational accountability.
          </p>
        </div>
        <div className="mt-10 grid grid-cols-3 gap-4 max-md:grid-cols-1">
          {pillars.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article key={pillar.title} className="feature-card">
                {pillar.title === "Proactive Dispatch" ? (
                  <Photo
                    name="pillarcard2-intelligent-dispatch"
                    widths={[640, 1024]}
                    sizes="(max-width: 767px) 100vw, 360px"
                    alt="Dispatcher monitoring live route tracking screens"
                    width={1536}
                    height={1024}
                    className="pillar-photo"
                  />
                ) : null}
                <Icon className="mb-3.5 text-[var(--op-navy)]" size={20} />
                <h3 className="mb-2 text-[15px] font-medium leading-snug text-[var(--op-navy)]">{pillar.title}</h3>
                <p className="m-0 text-[13px] leading-[1.6] text-[var(--op-gray-text)]">{pillar.body}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function MonthlyReport() {
  return (
    <section className="section-shell bg-white">
      <div className="content-shell grid grid-cols-2 items-start gap-12 max-md:grid-cols-1">
        <div>
          <p className="section-label">Operational analytics</p>
          <h2 className="section-title">Every invoice comes with a performance report.</h2>
          <div className="body-copy mt-6 max-w-[560px] space-y-4">
            <p>Every recurring client receives a monthly operational report — not just a bill.</p>
            <p>
              Delivery volume, on-time performance, average response time, STAT performance, and route
              recommendations for the month ahead.
            </p>
            <p>You see exactly how your deliveries performed — and what we recommend changing.</p>
            <p>Most couriers tell you what they did. We tell you what to do next.</p>
          </div>
          <p className="mt-5 max-w-[560px] border-t border-[var(--op-gray-border)] pt-5 text-sm leading-[1.7] text-[var(--op-gray-text)]">
            New clients can start with a no-risk 30–60 day pilot route. We track on-time rate, response time, and
            chain-of-custody completeness from day one, so you can judge us on results.
          </p>
        </div>
        <div className="overflow-hidden rounded-xl border border-[var(--op-gray-border)] bg-white shadow-[0_18px_50px_rgba(10,42,110,0.07)]">
          <div className="bg-[var(--op-navy)] px-5 py-3.5">
            <p className="mb-[3px] text-[11px] uppercase tracking-[0.06em] text-white/70">Monthly Report · Sample format</p>
            <p className="m-0 text-sm font-medium text-white">Your organization</p>
          </div>
          <div>
            {reportRows.map(([label, value]) => (
              <div
                key={label}
                className="flex justify-between gap-4 border-b border-[rgba(0,0,0,0.06)] px-5 py-2.5 last:border-b-0"
              >
                <span className="text-[13px] text-[var(--op-gray-text)]">{label}</span>
                <span
                  className="text-[13px] font-medium text-[var(--op-navy)]"
                >
                  {value}
                </span>
              </div>
            ))}
          </div>
          <div className="bg-[var(--op-navy-light)] px-5 py-3.5">
            <p className="mb-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--op-navy)]">
              Recommendation
            </p>
            <p className="m-0 text-[13px] leading-[1.6] text-[#185fa5]">
              Example: &ldquo;Move Tuesday afternoon pickup windows 30 minutes earlier to avoid peak I-4 traffic.&rdquo;
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Services() {
  return (
    <section id="services" className="section-shell scroll-mt-16 bg-[var(--op-gray-bg)]">
      <div className="content-shell">
        <div className="section-heading-row">
          <div>
            <p className="section-label">What we deliver</p>
            <h2 className="section-title max-w-[620px]">
              Specialized medical courier services across Orlando and central Florida.
            </h2>
          </div>
          <div className="service-area-card">
            <p className="micro-label">Service area</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {counties.map((area) => (
                <span key={area} className="area-chip">
                  {area}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="services-photo-card">
          <Photo
            name="services-section"
            widths={[640, 1024, 1600]}
            sizes="(max-width: 1100px) 100vw, 1100px"
            alt="Clinical laboratory with temperature-controlled medical storage"
            width={1672}
            height={941}
            className="section-photo"
          />
        </div>
        <p className="mt-5 max-w-[720px] text-sm leading-[1.7] text-[var(--op-gray-text)]">
          Our service area covers Orange, Seminole, Osceola, Lake, and Volusia counties. Scheduled routes and same-day
          STAT delivery are available for hospitals, independent laboratories, pharmacies, medical suppliers, and home
          health agencies.
        </p>
        <div className="mt-10 grid grid-cols-4 gap-3 max-md:grid-cols-2">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <article key={service.label} className="service-tile">
                <Icon className="mx-auto mb-2.5 text-[var(--op-navy)]" size={22} />
                <h3 className="m-0 text-[13px] font-medium leading-[1.4] text-[var(--op-navy)]">{service.label}</h3>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const whoWeServe = [
  "Independent laboratories",
  "Hospitals & health systems",
  "Retail & specialty pharmacies",
  "Home health agencies",
  "Physician practices & clinics",
  "Medical suppliers",
  "Dental & veterinary practices",
  "Clinical trial sites"
];

function WhoWeServe() {
  return (
    <section className="section-shell bg-white">
      <div className="content-shell grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-start gap-12 max-md:grid-cols-1">
        <div>
          <p className="section-label">Who we serve</p>
          <h2 className="section-title">A new Orlando courier. We&apos;ll earn your trust on a pilot route.</h2>
          <div className="body-copy mt-6 max-w-[560px] space-y-4">
            <p>
              OP Genesis is a new, Orlando-based healthcare logistics company. You won&apos;t find borrowed hospital
              logos or partnerships we haven&apos;t earned on this page.
            </p>
            <p>
              Instead, we offer a no-risk 30–60 day pilot route. We track on-time rate, response time, and
              chain-of-custody completeness from the first pickup, and share the results with you — so you can decide
              on real numbers.
            </p>
          </div>
        </div>
        <div className="visual-card border border-[var(--op-gray-border)]">
          <p className="micro-label">Built for</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {whoWeServe.map((segment) => (
              <span key={segment} className="trust-pill rounded-full border border-[var(--op-gray-border)] px-3 py-1.5">
                <span className="trust-check">
                  <IconCheck size={11} aria-hidden="true" />
                </span>
                {segment}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  const r = rates;
  return (
    <section id="pricing" className="section-shell scroll-mt-16 bg-white">
      <div className="content-shell">
        <div className="section-heading-row">
          <div>
            <p className="section-label">Pricing</p>
            <h2 className="section-title">Straightforward starting rates.</h2>
          </div>
          <p className="heading-sidecopy">
            GPS tracking, electronic chain of custody, digital proof of delivery, and a monthly performance report are
            included with every service — never an add-on.
          </p>
        </div>
        <div className="mt-10 grid grid-cols-4 gap-4 max-lg:grid-cols-2 max-md:grid-cols-1">
          <article className="price-card">
            <h3 className="price-card-name">Recurring route</h3>
            <p className="price-card-price">
              {usd(r.recurring.monthlyMinimum)}
              <span className="price-card-unit">/month</span>
            </p>
            <p className="price-card-body">
              Daily Mon–Fri pickup at one location, up to {r.recurring.includedStops} stops a month.
            </p>
            <ul className="price-card-list">
              <li>
                Additional stops{" "}
                <strong>
                  {usd(r.recurring.extraStopLow)}–{usd(r.recurring.extraStopHigh)}
                </strong>
              </li>
            </ul>
          </article>
          <article className="price-card">
            <h3 className="price-card-name">STAT / rush</h3>
            <p className="price-card-price">
              from {usd(r.stat[0].price)}
              <span className="price-card-unit">/run</span>
            </p>
            <p className="price-card-body">
              Priced by distance.{" "}
              <Link className="intake-link" href={statHref}>
                Request a STAT pickup
              </Link>
            </p>
            <ul className="price-card-list">
              {r.stat.map((band) => (
                <li key={band.label}>
                  {band.label} <strong>{usd(band.price)}</strong>
                </li>
              ))}
            </ul>
          </article>
          <article className="price-card">
            <h3 className="price-card-name">Temperature-controlled</h3>
            <p className="price-card-price">
              +{usd(r.temperature.perDelivery)}
              <span className="price-card-unit">/delivery</span>
            </p>
            <p className="price-card-body">Refrigerated, frozen, and controlled-temperature transport with logged readings.</p>
            <ul className="price-card-list">
              <li>
                Dedicated cold-chain route <strong>from {usd(r.temperature.dedicatedMonthlyMinimum)}/mo</strong>
              </li>
            </ul>
          </article>
          <article className="price-card">
            <h3 className="price-card-name">Dedicated multi-stop route</h3>
            <p className="price-card-price">
              from {usd(r.dedicated.monthlyLow)}
              <span className="price-card-unit">/month</span>
            </p>
            <p className="price-card-body">
              Scoped to your stop count, mileage, and service levels — for hospital networks and multi-site labs.
            </p>
            <ul className="price-card-list">
              <li>
                Typical range{" "}
                <strong>
                  {usd(r.dedicated.monthlyLow)}–{usd(r.dedicated.monthlyHigh)}+
                </strong>
              </li>
            </ul>
          </article>
        </div>
        <div className="mt-6 flex items-center justify-between gap-6 rounded-xl bg-[var(--op-gray-bg)] px-5 py-4 max-md:flex-col max-md:items-start">
          <p className="m-0 max-w-[720px] text-[13px] leading-[1.7] text-[var(--op-gray-text)]">
            After-hours and weekend service ({r.afterHours.window}): +{r.afterHours.percent}% or{" "}
            {usd(r.afterHours.minimum)}, whichever is greater. Rates are starting rates; your quote depends on mileage,
            volume, and handling requirements.
          </p>
          <Link className="btn-primary shrink-0 px-5 py-2.5 text-[14px]" href={intakeHref}>
            Get your estimate
          </Link>
        </div>
      </div>
    </section>
  );
}

const comparison: [string, string, string][] = [
  ["Who carries it", "Trained drivers assigned to your account", "Whichever nearby driver accepts the job"],
  ["Driver training", "HIPAA awareness and chain-of-custody training before any route", "Short in-app training, if any"],
  ["Chain of custody", "Electronic signature and timestamp at every hand-off", "Photo at drop-off"],
  ["Temperature-sensitive items", "Logged readings on every temperature-controlled run", "Usually not supported"],
  ["When something goes wrong", "A named contact who calls you first", "App support chat"],
  ["Accountability", "Monthly performance report and a no-risk pilot route", "Star ratings"],
  ["Pricing", "Published rates, quoted up front", "Per-delivery fees that can change"]
];

function Comparison() {
  return (
    <section className="section-shell bg-[var(--op-gray-bg)]">
      <div className="content-shell">
        <div className="section-heading-row">
          <div>
            <p className="section-label">Why not a delivery app?</p>
            <h2 className="section-title">Gig apps are built for takeout. Your specimens aren&apos;t takeout.</h2>
          </div>
          <p className="heading-sidecopy">
            On-demand delivery apps are a good fit for routine prescriptions to patients&apos; homes. When a sample
            can&apos;t be lost, delayed, or left warm, you need a courier that answers for every hand-off.
          </p>
        </div>
        <div className="compare-wrap mt-10">
          <table className="compare-table">
            <thead>
              <tr>
                <th scope="col">
                  <span className="sr-only">Feature</span>
                </th>
                <th scope="col" className="compare-us">
                  OP Genesis
                </th>
                <th scope="col">Typical gig delivery app</th>
              </tr>
            </thead>
            <tbody>
              {comparison.map(([feature, us, them]) => (
                <tr key={feature}>
                  <th scope="row">{feature}</th>
                  <td className="compare-us">
                    <IconCheck size={14} aria-hidden="true" className="compare-check" />
                    {us}
                  </td>
                  <td>{them}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-[12px] leading-[1.6] text-[var(--op-gray-text)]">
          Gig app features vary by provider and market. Compared with general on-demand delivery platforms, not any
          specific company.
        </p>
      </div>
    </section>
  );
}

function Why() {
  return (
    <section className="section-shell bg-white">
      <div className="content-shell grid grid-cols-[minmax(0,0.95fr)_360px] items-center gap-14 max-lg:grid-cols-1">
        <div>
          <p className="section-label">Why OP Genesis</p>
          <h2 className="section-title">We don&apos;t compete on price. We compete on reliability.</h2>
          <div className="body-copy mt-6 max-w-[650px] space-y-5">
            <p>Any courier can pick up a package.</p>
            <p>
              OP Genesis builds visibility into every contract — GPS tracking on every route, electronic chain of
              custody and digital proof of delivery on every handoff, proactive updates when something changes, and a
              performance report every month.
            </p>
            <p>
              We move your specimens and supplies — and show you where delays and bottlenecks are forming, so your
              team can plan around them.
            </p>
            <p className="text-[17px] font-medium leading-[1.4] text-[var(--op-navy)]">
              That&apos;s not a courier service.
              <br />
              That&apos;s a logistics partner.
            </p>
          </div>
        </div>
        <div className="visual-card overflow-hidden">
          <p className="micro-label">Included as standard</p>
          <div className="mt-4 space-y-3">
            {[
              ["Electronic chain of custody", "Every delivery"],
              ["GPS route tracking", "Every route"],
              ["Monthly performance report", "Included"]
            ].map(([label, value]) => (
              <div key={label} className="score-row">
                <span>{label}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
          <div className="image-slot mt-5">
            <Emblem className="h-24 w-auto opacity-90" />
          </div>
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="scroll-mt-16 bg-[var(--op-gray-bg)] px-6 py-12">
      <div className="mx-auto max-w-[760px] rounded-2xl border border-[var(--op-gray-border)] bg-white px-8 py-7 text-center shadow-[0_14px_40px_rgba(10,42,110,0.04)] max-md:px-5">
        <p className="m-0 text-sm leading-[1.8] text-[var(--op-gray-text)]">
          OP Genesis is a healthcare logistics company based in Orlando, Florida, built to serve hospitals, independent
          laboratories, pharmacies, medical suppliers, and home health agencies across central Florida. Every route
          includes GPS tracking, electronic chain of custody, digital proof of delivery, and a monthly operational
          performance report — standard, not an upsell.
        </p>
      </div>
    </section>
  );
}

function FAQ() {
  return (
    <section className="section-shell bg-white">
      <div className="content-shell max-w-[760px]">
        <div className="faq-heading">
          <p className="section-label">Common questions</p>
          <h2 className="section-title">Everything you need to know before you call.</h2>
          <p>
            Quick answers for healthcare teams evaluating OP Genesis for courier coverage, compliance, and delivery
            documentation.
          </p>
        </div>
        <div className="mt-10 rounded-2xl border border-[var(--op-gray-border)] bg-white">
          {faqs.map((faq, index) => (
            <details key={faq.question} className={`faq-item ${index !== faqs.length - 1 ? "border-b border-[var(--op-gray-border)]" : ""}`}>
              <summary>
                <span>{faq.question}</span>
                <span className="faq-icon">
                  <IconChevronDown size={18} aria-hidden="true" />
                </span>
              </summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section id="contact" className="relative overflow-hidden bg-[var(--op-navy)] px-6 py-20 text-center">
      <Emblem className="cta-emblem pointer-events-none absolute left-1/2 top-1/2 h-[320px] w-auto -translate-x-1/2 -translate-y-1/2 opacity-[0.06]" />
      <div className="final-cta-inner relative mx-auto max-w-[520px]">
        <h2 className="mx-auto mb-4 max-w-[480px] text-[26px] font-medium leading-[1.3] text-white">
          Built for healthcare networks that demand more than a driver.
        </h2>
        <p className="mx-auto mb-7 max-w-[440px] text-[15px] leading-[1.7] text-white/65">
          Schedule a 20-minute call. We&apos;ll review your routes and requirements and propose a no-risk 30–60 day
          pilot route — so you can judge us on tracked results, not promises.
        </p>
        <Link className="btn-teal px-8 py-3.5 text-[15px]" href={intakeHref}>
          Book a Demo
        </Link>
        <p className="mt-3.5 text-[13px] text-white/65">We aim to respond within one business day.</p>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <Navigation />
      <main id="main">
        <Hero />
        <StatsBar />
        <Problem />
        <div className="msec-group">
          <p className="msec-group-title">Tap a topic to learn more</p>
          <MobileSection label="How it works" teaser="Proactive delay alerts with a new ETA" anchor="how-it-works">
            <Solution />
          </MobileSection>
          <MobileSection label="What sets us apart" teaser="Live tracking, dispatch, monthly reports" anchor="solutions">
            <Pillars />
          </MobileSection>
          <MobileSection label="Monthly performance report" teaser="What every recurring client receives">
            <MonthlyReport />
          </MobileSection>
          <MobileSection label="Services & service area" teaser="Specimens, pharmacy, STAT, temperature control" anchor="services">
            <Services />
          </MobileSection>
          <MobileSection label="Pricing" teaser="Routes from $750/month · STAT from $75" anchor="pricing">
            <Pricing />
          </MobileSection>
          <MobileSection label="Why not a delivery app?" teaser="OP Genesis vs. gig delivery apps">
            <Comparison />
          </MobileSection>
          <MobileSection label="Why OP Genesis" teaser="Reliability over the lowest price">
            <Why />
          </MobileSection>
          <MobileSection label="Who we serve" teaser="Labs, pharmacies, clinics, home health">
            <WhoWeServe />
          </MobileSection>
        </div>
        <About />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </>
  );
}
