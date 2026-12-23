import Link from "next/link";
import { IconLock } from "@tabler/icons-react";
import { MobileMenu } from "@/components/MobileMenu";
import { careersMailto, site } from "@/lib/content";

export const intakeHref = "/intake/";
export const statHref = "/stat/";
export const portalHref = "/portal/";

export function Logo({ inverse = false }: { inverse?: boolean }) {
  return (
    <div className={`logo-wrap ${inverse ? "logo-wrap-dark" : ""}`}>
      <img
        src="/images/op-genesis-wordmark.webp"
        alt="OP Genesis"
        width={400}
        height={64}
        className="logo-wordmark"
      />
    </div>
  );
}

export function Emblem({ className = "" }: { className?: string }) {
  return (
    <img
      src="/images/op-genesis-emblem.webp"
      alt=""
      width={640}
      height={468}
      loading="lazy"
      decoding="async"
      className={`select-none ${className}`}
      aria-hidden="true"
    />
  );
}

export function Navigation() {
  return (
    <header className="sticky top-0 z-50 h-16 border-b border-[var(--op-gray-border)] bg-white/95 px-6 backdrop-blur">
      <nav className="mx-auto flex h-full max-w-[1100px] items-center justify-between">
        <Link href="/" aria-label="OP Genesis home">
          <Logo />
        </Link>
        <div className="nav-items hidden items-center gap-6 md:flex max-lg:gap-4">
          <Link className="nav-link" href="/#solutions">
            Solutions
          </Link>
          <Link className="nav-link" href="/#services">
            Services
          </Link>
          <Link className="nav-link" href="/#pricing">
            Pricing
          </Link>
          <Link className="nav-link max-lg:hidden" href="/#about">
            About
          </Link>
          <Link className="nav-link max-lg:hidden" href="/#contact">
            Contact
          </Link>
          <Link className="nav-link nav-link-stat" href={statHref}>
            STAT Pickup
          </Link>
          <div className="flex items-center gap-2">
            <Link className="btn-secondary nav-portal px-3.5 py-2 text-[13px]" href={portalHref}>
              <IconLock size={14} aria-hidden="true" />
              Client Login
            </Link>
            <Link className="btn-primary px-[18px] py-2 text-[13px]" href={intakeHref}>
              Request a Demo
            </Link>
          </div>
        </div>
        <MobileMenu />
      </nav>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="bg-[var(--op-navy-dark)] px-6 pb-8 pt-16">
      <div className="mx-auto max-w-[1100px]">
        <div className="grid grid-cols-4 gap-10 max-md:grid-cols-1">
          <div>
            <Logo inverse />
            <p className="mt-3 text-[13px] text-white/70">Delivering Care. Every Time.</p>
          </div>
          <FooterColumn
            title="Services"
            links={["Specimen Transport", "Pharmacy Delivery", "STAT & Emergency", "Lab-to-Lab Transfer"]}
          />
          <div>
            <h3 className="footer-heading">Company</h3>
            <Link className="footer-link" href="/#about">
              About Us
            </Link>
            <Link className="footer-link" href="/#how-it-works">
              Our Approach
            </Link>
            <a className="footer-link" href={careersMailto}>
              Careers
            </a>
            <Link className="btn-teal mt-2 px-4 py-2 text-[13px]" href={intakeHref}>
              Request a Demo
            </Link>
          </div>
          <div>
            <h3 className="footer-heading">Contact</h3>
            <a className="footer-link" href={site.phoneHref}>
              {site.phoneDisplay}
            </a>
            <Link className="footer-link" href={statHref}>
              Request a STAT pickup
            </Link>
            <Link className="footer-link" href={portalHref}>
              Client portal login
            </Link>
            <a className="footer-link" href={`mailto:${site.email}`}>
              {site.email}
            </a>
            <p className="m-0 text-[13px] leading-8 text-white/70">
              {site.city}, {site.region} {site.postalCode}
            </p>
          </div>
        </div>
        <div className="mt-12 flex items-center justify-between gap-6 border-t border-white/10 pt-6 max-md:flex-col max-md:items-start">
          <p className="m-0 flex flex-wrap gap-3 text-xs text-white/65">
            <span>GPS-Tracked Routes</span>
            <span>·</span>
            <span>Electronic Chain of Custody</span>
            <span>·</span>
            <span>Monthly Performance Reports</span>
          </p>
          <p className="m-0 max-w-[520px] text-xs text-white/60">
            OP Genesis Healthcare Logistics Solutions Serving Orlando, Orange County, Seminole County, Osceola County,
            and central Florida.
          </p>
        </div>
        <p className="mt-4 text-xs text-white/60">
          © 2026 OP Genesis Healthcare Logistics Solutions. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: string[] }) {
  return (
    <div>
      <h3 className="footer-heading">{title}</h3>
      {links.map((link) => (
        <Link key={link} className="footer-link" href="/#services">
          {link}
        </Link>
      ))}
    </div>
  );
}
