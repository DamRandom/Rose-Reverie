# Rosé Reverie

A customizable luxury hair & beauty salon website product with an integrated, database-agnostic appointment booking demonstration and administrative operations dashboard, built with Next.js 16, React 19, TypeScript, Tailwind CSS, and Framer Motion.

> **Demonstration Notice:** Rosé Reverie is a fictional showcase brand, not an operating salon. **No external database, authentication provider, payment gateway, email service, or WhatsApp API is connected.** All booking records run locally in your browser via seeded demo data and `localStorage`.

## Highlights

- **Editorial Public Website (`/`):** Dark pine-slate (`#182526`) & dusty rose (`#A66565`) design language, `Cormorant Garamond` + `DM Sans` typography, responsive mobile carousels, and **FR / EN / ES** localization.
- **6-Step Public Booking Experience (`/#booking`):** Live service catalog, eligible specialist filtering (+ *"Any available specialist"*), interactive calendar, timezone-aware slot calculation, guest form, summary, and on-screen confirmation with unique `RR-...` reference.
- **Administrative Dashboard (`/admin`):** Demo-gated salon workspace with live KPIs, Day/Week calendar, mobile agenda, searchable appointment list, manual bookings (`ADMIN` / `WHATSAPP` / `PHONE` / `OTHER`), editing, rescheduling, cancellation, strict status transitions, and controlled demo reset.
- **Database-Agnostic Architecture (`src/booking/`):** Clean Ports & Adapters separation ready for a future PostgreSQL, Supabase, Prisma, or REST adapter without rewriting booking logic or UI.

## Quick Start

No environment variables or external credentials are required.

```bash
npm install
npm run dev
```

- Public Website: [http://localhost:3000](http://localhost:3000)
- Admin Demo Dashboard: [http://localhost:3000/admin](http://localhost:3000/admin)

## Scripts

- `npm run dev` — Start local development server.
- `npm run build` — Build production bundle.
- `npm run start` — Start production server.
- `npm run lint` — Run ESLint 9 with Next.js 16 flat config.
- `npm test` — Run the 11-scenario booking engine, admin, conflict, and persistence test suite.
- `npx tsc --noEmit` — Run strict TypeScript type checking.

## Handover & Technical Documentation

- [Product Overview](./docs/PRODUCT_OVERVIEW.md)
- [Installation & Customization Guide](./docs/INSTALLATION_GUIDE.md)
- [Client & Developer Handover Guide](./docs/CLIENT_HANDOVER.md)
- [Asset & License Audit](./docs/ASSET_LICENSE_AUDIT.md)
- [Booking Architecture](./src/booking/ARCHITECTURE.md)
- [Production Integration Status](./src/booking/INTEGRATION_STATUS.md)
