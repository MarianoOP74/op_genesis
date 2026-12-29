// Single source of truth for content that appears both on the page and in
// structured data (JSON-LD), so the two can never drift apart.

export const site = {
  url: "https://www.opgenesis.com",
  name: "OP Genesis",
  legalName: "OP Genesis Healthcare Logistics Solutions",
  phoneDisplay: "407-225-1201",
  phoneE164: "+1-407-225-1201",
  phoneHref: "tel:+14072251201",
  email: "contact@opgenesis.com",
  city: "Orlando",
  region: "FL",
  postalCode: "32856",
  description:
    "GPS-tracked medical courier service with electronic chain of custody for hospitals, labs, and pharmacies in Orlando, FL. Monthly performance reports included. Request a demo."
};

/**
 * Zapier "Catch Hook" URL that receives intake form submissions.
 * NEXT_PUBLIC_ZAPIER_WEBHOOK_URL (e.g. in Vercel project settings) overrides it.
 * If set to an empty string, the form falls back to opening a pre-filled email.
 */
export const intakeWebhookUrl =
  process.env.NEXT_PUBLIC_ZAPIER_WEBHOOK_URL ?? "https://hooks.zapier.com/hooks/catch/28026602/4i34d8m/";

/** Zapier workflow that creates the HubSpot contact, company and "New intake" deal (intake form only, not STAT). */
/** Zapier workflow that turns website STAT requests into Detrack pickup + drop-off jobs. Empty string disables it. */
export const dispatchWebhookUrl =
  process.env.NEXT_PUBLIC_DISPATCH_WEBHOOK_URL ?? "https://hooks.zapier.com/hooks/catch/28026602/AnloRqTF9PKX7mpJ/";

export const crmWebhookUrl =
  process.env.NEXT_PUBLIC_CRM_WEBHOOK_URL ?? "https://hooks.zapier.com/hooks/catch/28026602/CB220HeU7TPKVOnRg/";
/**
 * OP Genesis client portal (LaunchBay). Clients sign in here; LaunchBay sends them to the right login page.
 * If the portal moves to a custom domain (e.g. portal.opgenesis.com, LaunchBay Premium), change it here
 * or set NEXT_PUBLIC_CLIENT_PORTAL_URL.
 */
export const clientPortalUrl = process.env.NEXT_PUBLIC_CLIENT_PORTAL_URL ?? "https://opgenesis.launchportal.com";

/**
 * false: clients sign in with a one-time email link (LaunchBay default, "magic links").
 * true:  clients use a password (LaunchBay Settings > Portals > Portal Security, Premium plan).
 * Controls the instructions shown on /portal/.
 */
export const clientPortalUsesPasswords = false;

export const careersMailto = `mailto:${site.email}?subject=${encodeURIComponent("Careers at OP Genesis")}`;

export const counties = ["Orange", "Seminole", "Osceola", "Lake", "Volusia"];

export const faqs = [
  {
    question: "What areas does OP Genesis serve?",
    answer:
      "OP Genesis provides medical courier services throughout the Orlando metropolitan area and central Florida, including Orange, Seminole, Osceola, Lake, and Volusia counties. Contact us about locations outside this area."
  },
  {
    question: "How does OP Genesis protect patient privacy?",
    answer:
      "Our handling procedures are built around HIPAA requirements. Drivers complete HIPAA awareness and chain-of-custody training before running routes, and every handoff is documented electronically. We'll walk your compliance team through our privacy and handling procedures before service starts."
  },
  {
    question: "What types of medical items does OP Genesis transport?",
    answer:
      "OP Genesis transports laboratory specimens, STAT and emergency deliveries, pharmaceutical medications, medical supplies, temperature-controlled items, and lab-to-lab transfers for hospitals, laboratories, pharmacies, medical suppliers, and home health agencies across central Florida."
  },
  {
    question: "How does OP Genesis handle delivery delays?",
    answer:
      "Every route is GPS-tracked and monitored by dispatch throughout the day. When traffic or a delay puts a pickup at risk, we re-route and send your designated contact an update with a new ETA — so you hear about it from us, not after the fact."
  },
  {
    question: "Does OP Genesis provide proof of delivery?",
    answer:
      "Yes. Every delivery includes digital chain of custody documentation with timestamped pickup and delivery confirmation, driver identification, and recipient sign-off. Records are summarized in your monthly report and available on request."
  },
  {
    question: "How much does OP Genesis cost?",
    answer:
      "Recurring routes start at $750/month for a daily Monday–Friday pickup at one location (up to 22 stops), with additional stops at $18–$25. STAT deliveries are $75 for 0–15 miles, $125 for 16–40 miles, and $195 for 41–80 miles. Temperature-controlled transport adds $25 per delivery, and after-hours or weekend service adds 25% or $30, whichever is greater. Complete the intake form for an instant estimate."
  },
  {
    question: "How do I start service with OP Genesis?",
    answer:
      "Request a 20-minute call through our website. We'll review your pickup locations, delivery volume, and service requirements, then send a tailored proposal. New clients can start with a no-risk 30–60 day pilot route with tracked on-time, response-time, and chain-of-custody results."
  }
];
