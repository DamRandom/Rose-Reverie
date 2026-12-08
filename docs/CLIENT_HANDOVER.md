# Rosé Reverie — Client & Developer Handover Guide

## 1. What the Buyer Receives

- A complete, responsive Next.js 16 + TypeScript + Tailwind CSS + Framer Motion luxury salon website (`/`).
- A working 6-step public booking demonstration integrated into the salon design (FR / EN / ES).
- A dedicated `/admin` operational dashboard (overview metrics, Day/Week calendar, mobile agenda, searchable list, manual booking, edit, reschedule, cancel, status rules, and catalog matrix).
- A clean, tested, database-agnostic booking domain engine (`src/booking/`) with 11 passing automated tests (`npm test`).
- Technical and handover documentation (`docs/` and `src/booking/ARCHITECTURE.md` + `INTEGRATION_STATUS.md`).

---

## 2. What Is Already Functional vs. Temporary

### Functional & Reusable Today (`READY_FOR_INTEGRATION`)
- Complete public salon UI, responsive design, animations, accessibility, SEO foundation (`robots.ts`, `sitemap.ts`, Open Graph, JSON-LD).
- Complete booking domain rules: split shifts, service durations & buffers, specialist capability matching, `"Any available specialist"` aggregation, schedule exceptions, conflict prevention, rescheduling, cancellation, and terminal status guards.
- Public 6-step booking flow and `/admin` management workflows.

### Temporary Demo Implementations (`DEMO_ONLY`)
- Browser `localStorage` persistence (`DemoBookingAdapter`).
- Shared client-side singleton (`src/booking/runtime.ts`) and cross-tab `window.storage` sync.
- In-process async mutex (`withProfessionalLocks`) for single-browser concurrency.
- `AdminDemoGate` (`sessionStorage` toggle — **not** real authentication).
- Seeded fictional salon data (`seedData.ts`) and **Reset Demo** button.

---

## 3. Fictional Content Replacement Inventory (Required Before Launch)

Every item below is **confirmed fictional demonstration content** and must be replaced with real business data before launching a live salon:

| Category | Current Fictional Value | File(s) to Update |
|---|---|---|
| **Brand Name & Tagline** | `Rosé Reverie`, founded `2025`, `"Concept Démonstration"` | `src/config/site.ts`, `src/locales/dictionaries.ts`, `src/app/layout.tsx` |
| **Logos** | `public/logo/logo1.png`, `public/logo/logo.png` | `public/logo/`, `src/config/site.ts` |
| **Contact & Socials** | `contact@rose-reverie.example`, `phone: null`, `addressLine: null`, `socials: null` | `src/config/site.ts` |
| **Photography & Videos** | Stock-named JPEGs in `public/images/Pink&White/` & 3 MP4s in `public/videos/` | `public/`, `src/config/site.ts`, `src/data/services.ts` |
| **Salon History Milestones** | 3 placeholder milestones all dated `2025` | `src/locales/dictionaries.ts` (`history.milestones`) |
| **Team / Specialists** | `Sophie Laurent`, `Camille Dubois`, `Isabelle Morel` (monogram initials, no portraits) | `src/config/site.ts`, `src/booking/adapters/demo/seedData.ts`, `src/locales/dictionaries.ts` |
| **Services, Prices & Hours** | 5 sample services (`45 €–165 €`) & sample split shifts | `src/booking/adapters/demo/seedData.ts`, `src/data/services.ts`, `src/locales/dictionaries.ts` |
| **Testimonials** | Fictional reviews by `Élodie Martin`, `Luc Moreau`, `Claire Bernard` | `src/config/site.ts`, `src/locales/dictionaries.ts` |
| **Demo Customers & Appointments** | `Demo Client — Claire B.`, `Demo Client — Maya L.`, `RR-DEMO0001`, `RR-DEMO0002` | Replace `DemoBookingAdapter` with production database adapter |

---

## 4. What Is Not Included (Requires External Integrations)

Before operating a real commercial salon, a developer must implement:
1. **Persistent Shared Database Adapter** (e.g., PostgreSQL / Supabase / Prisma) implementing `BookingDataAdapter` (`src/booking/repositories/interfaces.ts`) with database-level transactions and exclusion constraints for multi-user concurrency.
2. **Production Authentication & Authorization** replacing `AdminDemoGate` to protect `/admin` and admin API routes (`OWNER` / `MANAGER` / `STAFF` roles).
3. **Server-Side API Endpoints** (Next.js Route Handlers / Server Actions) with input validation (e.g., Zod) and rate limiting.
4. **Transactional Notifications** (Email via Resend/Postmark, SMS via Twilio, and/or WhatsApp Business API).
5. **Online Payments / Deposits** (e.g., Stripe Checkout + webhooks) if deposits or prepayment are enabled.
6. **Production Hosting & Environment Variables** (`NEXT_PUBLIC_SITE_URL`, database connection URLs, auth secrets) on a server-capable host (e.g., Vercel).
7. **Legal & Compliance Pages** (Privacy Policy, Terms of Service, Cookie Notice / GDPR compliance as required in the salon's jurisdiction).

---

## 5. Pre-Launch Developer Checklist

1. Replace all fictional content and unverified media assets (see [`ASSET_LICENSE_AUDIT.md`](./ASSET_LICENSE_AUDIT.md)).
2. Set `siteConfig.isDemoBrand = false` and configure `NEXT_PUBLIC_SITE_URL`.
3. Implement a production `BookingDataAdapter` and wire `/` and `/admin` to authenticated server endpoints.
4. Remove `AdminDemoGate` and the **Reset Demo** button from production builds.
5. Decide on deployment target and remove the legacy static `docs/` export artifacts if deploying on Vercel/Node.
6. Run `npm test`, `npx tsc --noEmit`, `npm run lint`, and `npm run build` before deployment.
