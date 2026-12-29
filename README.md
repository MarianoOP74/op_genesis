# OP Genesis Landing Page

Next.js site for OP Genesis Healthcare Logistics. Pages are prerendered; `/api/track` is the one server function.

## Develop

```bash
npm install
npm run dev
```

## Build and preview

```bash
npm run build     # production build in .next/
npm run preview   # serves the build at http://localhost:3000
```

`npm run check` runs lint, type-check and build together (the same steps CI runs on `main`).

## Project layout

- `app/` – page, layout (metadata + JSON-LD), icons, social image, robots/sitemap
- `components/` – `Photo` (responsive WebP images), `MobileMenu`
- `lib/content.ts` – shared business details and FAQ (used by both the page and structured data)
- `assets/source-images/` – original PNGs (not shipped)
- `public/images/` – optimized WebP files generated from the sources

## Images

Edit or add originals in `assets/source-images/`, then regenerate the WebP variants, icons and social image:

```bash
npm run images
```

## Deployment

The site is hosted on Vercel, connected to this GitHub repository. Every push to `main` builds and deploys to production automatically (Framework preset: Next.js, default build settings).

## Delivery tracking (`/track`)

Customers enter their reference number and drop-off ZIP code at `/track/` (a link like
`/track/?ref=STAT-20261229-AB12` fills in the reference). `app/api/track/route.ts` looks the delivery up in
Detrack on the server and returns only its progress: status steps, barcode scans, who signed, and the driver's
position while the delivery is under way. No addresses, contacts or item descriptions are sent to the browser.

It needs one environment variable in Vercel (Project → Settings → Environment Variables, Production):

- `DETRACK_API_KEY` — the Detrack API key (Detrack: Settings → API). Never commit it.

Without it the page says online tracking is unavailable and asks the customer to call.

