# Rosé Reverie

An editorial, luxury hair & beauty salon web application built with Next.js 16, React 19, TypeScript, Tailwind CSS, and Framer Motion.

> **Demonstration Notice:** Rosé Reverie is a fictional portfolio showcase project, not an operating salon. **No external database or backend service is connected.** The booking architecture uses a self-contained, database-agnostic engine with seeded local demo data and browser `localStorage` persistence.

## Features

- **Editorial Visual Identity:** Dark pine-slate (`#182526`) and dusty rose (`#A66565`) palette paired with Cormorant Garamond and DM Sans typography.
- **Multilingual Support (`FR` / `EN` / `ES`):** Instant client-side localization with persistent locale preference and synchronized document language metadata.
- **Database-Agnostic Booking Architecture:** Clean Ports & Adapters separation (`src/booking/`) with domain models, repository interfaces, availability & conflict engine, and a resettable `localStorage` demo adapter. See [src/booking/ARCHITECTURE.md](./src/booking/ARCHITECTURE.md).
- **Responsive & Accessible:** Touch-friendly carousels, keyboard-navigable controls, visible focus states, and `prefers-reduced-motion` support.
- **SEO Foundation:** Server-rendered initial HTML, Open Graph & Twitter metadata, `robots.ts`, `sitemap.ts`, and configurable JSON-LD structured data.

## Getting Started

No environment variables or external credentials are required.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Scripts

- `npm run dev` — Start the Next.js development server.
- `npm run build` — Build the production bundle.
- `npm run start` — Start the production server.
- `npm run lint` — Run ESLint 9 with the Next.js 16 flat configuration.
- `npm test` — Run the booking engine, availability conflict, and persistence test suite.
- `npx tsc --noEmit` — Run TypeScript type checking.
