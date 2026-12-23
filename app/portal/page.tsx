import type { Metadata } from "next";
import {
  IconChartBar,
  IconClipboardCheck,
  IconFileText,
  IconKey,
  IconLogin,
  IconMail,
  IconRoute,
  IconSignature
} from "@tabler/icons-react";
import { Footer, Navigation } from "@/components/SiteChrome";
import { clientPortalResetUrl, clientPortalUrl, site } from "@/lib/content";

export const metadata: Metadata = {
  title: "Client Portal — OP Genesis",
  description:
    "Sign in to your OP Genesis client portal, or set your password for the first time. Onboarding, agreements, route plans, and monthly performance reports in one place.",
  alternates: { canonical: "/portal/" },
  robots: { index: false }
};

const inside = [
  { icon: IconClipboardCheck, text: "Onboarding steps and forms" },
  { icon: IconSignature, text: "Agreements to review and sign" },
  { icon: IconRoute, text: "Your route plan and pilot start date" },
  { icon: IconChartBar, text: "Pilot results and monthly performance reports" },
  { icon: IconFileText, text: "Shared files and delivery documentation" }
];

export default function PortalPage() {
  return (
    <>
      <Navigation />
      <main id="main" className="bg-[var(--op-gray-bg)] px-6 py-14 max-md:px-4 max-md:py-10">
        <div className="mx-auto max-w-[960px]">
          <p className="section-label">Client portal</p>
          <h1 className="section-title">Welcome back.</h1>
          <p className="body-copy mt-3 max-w-[620px]">
            Your OP Genesis client portal keeps onboarding, agreements, route plans, and reports in one place. It runs
            on LaunchBay, our client portal partner, so you&apos;ll sign in on a LaunchBay page.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-5 max-md:grid-cols-1">
            <section className="portal-card">
              <span className="portal-card-icon">
                <IconLogin size={20} aria-hidden="true" />
              </span>
              <h2 className="portal-card-title">Already have a password?</h2>
              <p className="portal-card-body">
                Sign in with the email address your OP Genesis contact invited to the portal.
              </p>
              <a className="btn-primary mt-auto w-full px-5 py-3 text-[15px]" href={clientPortalUrl}>
                Sign in to your portal
              </a>
            </section>

            <section className="portal-card">
              <span className="portal-card-icon portal-card-icon-teal">
                <IconKey size={20} aria-hidden="true" />
              </span>
              <h2 className="portal-card-title">First time here? Set your password</h2>
              <ol className="portal-steps">
                <li>
                  <strong>Check your inbox.</strong>{" "}When we add you to the portal, you&apos;ll get an invitation email
                  from LaunchBay. Open it and follow the link to choose your password.
                </li>
                <li>
                  <strong>Can&apos;t find it, or the link expired?</strong>{" "}Use the button below. Enter the same email
                  address we invited, and you&apos;ll get a link to set a new password.
                </li>
                <li>
                  <strong>Sign in</strong>{" "}with your email and new password.
                </li>
              </ol>
              <a className="btn-secondary mt-auto w-full px-5 py-3 text-[15px]" href={clientPortalResetUrl}>
                Set or reset my password
              </a>
            </section>
          </div>

          <div className="mt-5 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-5 max-md:grid-cols-1">
            <section className="portal-card portal-card-plain">
              <h2 className="portal-card-title">What&apos;s in your portal</h2>
              <ul className="mt-3 space-y-3">
                {inside.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-3 text-[14px] text-[var(--op-gray-text)]">
                    <Icon size={18} className="shrink-0 text-[var(--op-teal)]" aria-hidden="true" />
                    {text}
                  </li>
                ))}
              </ul>
            </section>
            <section className="portal-card portal-card-plain">
              <h2 className="portal-card-title">Need help signing in?</h2>
              <p className="portal-card-body">
                If you weren&apos;t invited yet, or your email isn&apos;t recognized, contact us and we&apos;ll send a new
                invitation.
              </p>
              <div className="mt-2 flex flex-col gap-2 text-[14px]">
                <a className="portal-help-link" href={site.phoneHref}>
                  {site.phoneDisplay}
                </a>
                <a className="portal-help-link" href={`mailto:${site.email}?subject=${encodeURIComponent("Client portal access")}`}>
                  <IconMail size={16} aria-hidden="true" /> {site.email}
                </a>
              </div>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
