# Rosé Reverie — Product Overview

> **Product Positioning:** Rosé Reverie is a customizable luxury hair & beauty salon website product with an integrated, database-agnostic appointment booking demonstration and administrative dashboard. It is **not** a hosted production reservation platform out of the box — connecting a persistent database, authentication, and notifications is handled cleanly via documented adapter integration points.

---

## 1. Main Features

### Public Salon Website (`/`)
- **Editorial Luxury Identity:** Dark pine-slate (`#182526`) and dusty rose (`#A66565`) palette paired with `Cormorant Garamond` and `DM Sans` typography, glassmorphic cards, subtle Framer Motion reveals, and responsive mobile carousels.
- **Complete Brand Presentation:** Split-screen Hero, About Us overlapping photo collage, Salon History vertical timeline, Magazine-grid Services showcase (with direct booking preselection), Video Reels showcase, Team showcase, and Testimonials.
- **Interactive 6-Step Public Booking Experience:**
  1. Service selection (descriptions, durations, prices)
  2. Specialist selection (only eligible specialists + *"Any available specialist"*)
  3. Interactive calendar & live engine-calculated time slots (respecting split shifts, buffers, schedule exceptions, and salon timezone)
  4. Guest customer details (no mandatory account registration)
  5. Editable booking summary with cancellation policy
  6. On-screen confirmation with unique `RR-...` reference code and actual booking status (`PENDING` / `CONFIRMED`)

### Administrative Operations Dashboard (`/admin`)
- **Overview Metrics:** Live counts for Today, Upcoming, Pending, Confirmed, Completed, and Cancelled appointments.
- **Operational Calendar:** Desktop Day & Week views (`xl+`), compact mobile & tablet agenda (`< xl`), date navigation, and Specialist / Status / Source filters.
- **Searchable Appointment List:** Instant search by client, reference code, phone, email, service, or specialist.
- **Full Appointment Lifecycle:** Manual booking (`ADMIN`, `WHATSAPP`, `PHONE`, `OTHER`), editing, rescheduling with live conflict prevention, two-step cancellation with reason, and strict status transition rules.
- **Services & Specialists Matrix:** Clear view of service capabilities, durations, buffers, and per-specialist pricing.
- **Controlled Demo Reset:** Confirmation-guarded restore to initial fictional seed data.

---

## 2. Supported Languages

- **French (`fr`)** — default
- **English (`en`)**
- **Spanish (`es`)**

Language selection persists locally and synchronizes `<html lang>` dynamically.

---

## 3. Technology Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **UI & Motion:** React 19, TypeScript 5 (`strict: true`), Tailwind CSS 3, Framer Motion 12
- **Icons & Fonts:** Lucide React, React Icons, Google Fonts (`Cormorant Garamond`, `DM Sans` via `next/font/google`)
- **Booking Architecture:** Database-agnostic Hexagonal (`Ports & Adapters`) engine in `src/booking/` with zero external runtime dependencies
- **Testing:** Built-in Node.js test runner (`npm test`) covering 11 public, admin, conflict, persistence, and cross-tab sync scenarios

---

## 4. Current Demo Limitations

- **Local Browser Persistence Only (`DEMO_ONLY`):** Bookings persist in `localStorage` per browser/device — no cross-device sync or shared server database.
- **No External Communications:** No emails, SMS, or WhatsApp messages are transmitted.
- **Demo Admin Gate:** `/admin` uses an honest `sessionStorage` demo gate, not production authentication.
- **Fictional Showcase Content:** All names, reviews, sample appointments, and stock media are demonstration placeholders requiring replacement before commercial launch.

---

## 5. Customization & Production Integration Path

- **White-Label Configuration:** Brand identity, media paths, contact info, default language, currency, timezone, and booking defaults are centralized in `src/config/site.ts`, `src/locales/dictionaries.ts`, `src/booking/adapters/demo/seedData.ts`, and `src/app/(page)/globals.css`.
- **Production Integration:** See [`src/booking/INTEGRATION_STATUS.md`](../src/booking/INTEGRATION_STATUS.md) and [`CLIENT_HANDOVER.md`](./CLIENT_HANDOVER.md) for the exact steps to connect PostgreSQL/Supabase, real authentication, email/WhatsApp notifications, and payments.
