# Emerald Acres — Nigerian real estate marketplace

A modern, responsive real estate marketplace and property agency website for
**Emerald Acres**, operating nationwide across Nigeria. Built with React, Vite,
Tailwind CSS v4, React Router and a Cloudflare Worker (Hono) for form handling.

Brand: deep emerald `#064E3B`, metallic gold `#D4AF37`, rich charcoal `#1E293B`
and off-white `#F8FAFC`. All prices are shown in Nigerian Naira (₦).

## Pages

- **Home** (`/`): hero with modern Nigerian architecture and a smart search bar
  (purpose tabs, state, city/neighbourhood, property type, budget), trust
  strip, featured properties, goal cards, featured cities (Abuja, Lagos, Port
  Harcourt, Enugu, Ibadan, Kano), how-it-works and a landlord call to action.
- **Buy** (`/buy`) and **Rent** (`/rent`): listings with advanced filters that
  live in the URL — purpose (Buy House / Buy Land), state (all 36 states +
  FCT), city/neighbourhood, price range (₦), bedrooms, property type (Duplex,
  Bungalow, Flat, Commercial, Dry Land, Estate Plot) and land title status
  (C of O, R of O, Governor's Consent, Excision, Registered Survey), plus
  keyword search and sorting.
- **Property detail** (`/property/:slug`): photo gallery, video walkthrough
  embed, description, features, neighbourhood highlights, interactive Google
  Map pin, installment/payment plan calculator (down payment %, duration in
  months, monthly and quarterly estimates), inline and sticky "Chat on
  WhatsApp" (pre-filled with title and link) and "Call Agent" buttons, and an
  inspection booking widget (in-person site visit or live video tour, date,
  time slot, contact details).
- **List Your Property** (`/list-property`): four-step landlord portal for
  house, land or rental submissions, with title documents, photo uploads with
  previews, asking price, owner contact and review before submitting.
- **About Us** (`/about`) and **Contact** (`/contact`): agency story, title
  vetting process, office contacts and a contact form.
- A 404 page.

## Run it

```sh
bun install
bun run dev        # Vite + the Worker in workerd
bun run build      # dist/client (assets) + dist/emerald_acres/index.js (Worker)
bun run typecheck
```

## Edit it

- **`src/data.ts` holds every string, filter list and seed listing.** `SITE`
  (phone, WhatsApp number, email, offices), `STATES` and
  `CITIES_BY_STATE`, `PROPERTIES` (price, specs, title type, verified flag,
  gallery, map pin, agent), `FEATURED_CITIES`, `TRUST_POINTS` and `PHOTOS`.
- **Images** are in `public/images/` (JPEG, under ~450KB each). Point `PHOTOS`
  entries at your own files to swap them.
- **Pages** are in `src/pages/`; routes are in `src/App.tsx`.
- **Design tokens** are in `src/styles.css` (`@theme`), with shared components
  in `src/components/`.
- **`src/worker/index.ts`** is the Cloudflare Worker:
  - `POST /api/inspections` validates an inspection booking and returns `201`
    with a reference (`IN-XXXXXX`).
  - `POST /api/listings` validates a landlord submission and returns `201`
    with a reference (`LP-XXXXXX`).
  - `POST /api/contact` validates a contact message and returns `201` with a
    reference (`CT-XXXXXX`).
  - Invalid fields return `422` with `fieldErrors`; bad JSON is `400`;
    `GET /api/health` returns `{ ok: true }`.

    The routes live in `src/worker/app.ts` and are shared by the Cloudflare
  Worker (`src/worker/index.ts`) and the Vercel serverless function
  (`api/[[...route]].ts`). The rules live in `src/shared/validation.ts` and are
  shared by the pages and the API. Submissions are validated but not stored:
  connect the handlers in `src/worker/app.ts` to email, a CRM or a database to
  keep them. Replace the placeholder phone, WhatsApp number and email address
  in `SITE` with your real details before going live.

## Publish on GitHub and Vercel

The repo is ready to push, and `vercel.json` sets the Vercel build:

```sh
git remote add origin https://github.com/<user>/<repo>.git
git push -u origin main
```

Then import the GitHub repo at <https://vercel.com/new> (or run
`vercel link && vercel git connect`). Vercel runs `vite build` with `VERCEL=1`,
so Vite skips the Cloudflare plugin and writes the static site to `dist/`.
The `api/[[...route]].ts` function serves `/api/*` with the same Hono app, and
`vercel.json` rewrites all other paths to `index.html` for the SPA router.

## Deploy with Freebuff Sites

`deploy.json` points at the build output (`dist/client` and
`dist/emerald_acres/index.js`). After `bun run build`, deploy from this
directory.

