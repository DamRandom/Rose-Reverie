# Rosé Reverie — Database-Agnostic Booking Architecture

> **Important:** Rosé Reverie is a fictional portfolio demonstration brand. **No external database, backend service, or environment variables are required or connected.** Both the public booking flow (`/`) and the administrative dashboard (`/admin`) run locally in the browser using seeded data plus `localStorage` persistence.

See [`INTEGRATION_STATUS.md`](./INTEGRATION_STATUS.md) for the explicit `DEMO_ONLY` / `READY_FOR_INTEGRATION` / `FUTURE_INTEGRATION` classification matrix.

---

## 1. End-to-End Public & Admin Data Flow

```
  Public Website (/)                         Administrative Dashboard (/admin)
  ├─ ServicesSection (preselects service)    ├─ AdminDemoGate (DEMO_ONLY session gate)
  └─ BookingSection (6-step wizard)          ├─ Overview KPIs + Day/Week Calendar
            │                                ├─ Searchable Appointment List
            │                                └─ Manual Booking / Edit / Reschedule / Cancel
            └───────────────┬──────────────────────────────┘
                            ▼
               getSharedBookingRuntime()       ← src/booking/runtime.ts (DEMO_ONLY singleton)
               ├─ engine: BookingEngine        ← src/booking/engine/bookingEngine.ts (READY_FOR_INTEGRATION)
               │    └─ calculateAvailableSlots ← src/booking/engine/availability.ts (READY_FOR_INTEGRATION)
               └─ adapter: DemoBookingAdapter  ← src/booking/adapters/demo/demoAdapter.ts (DEMO_ONLY)
                    ├─ Immutable Seed Snapshot ← src/booking/adapters/demo/seedData.ts
                    └─ Versioned localStorage  ← src/booking/adapters/demo/storage.ts
```

Because both `/` and `/admin` share the exact same `BookingEngine` and `DemoBookingAdapter` instance (plus a `window.storage` listener for cross-tab updates):
- A booking submitted on `/` appears immediately in `/admin`.
- A manual booking (`ADMIN`, `WHATSAPP`, `PHONE`, `OTHER`) created in `/admin` immediately blocks that time slot on `/`.
- Cancelling or rescheduling an appointment in `/admin` immediately updates availability on `/`.
- Resetting demo data in `/admin` restores the clean fictional seed snapshot across both views.

---

## 2. Core Modules

- **`src/booking/domain/models.ts`** (`READY_FOR_INTEGRATION`) — Database-agnostic domain models (`SalonSettings`, `Professional`, `Service`, `ProfessionalService`, `Customer`, `BusinessHours`, `ScheduleException`, `Appointment`, `PaymentSummary`, `TimeSlot`, `AggregatedTimeSlot`, `BookingError`).
- **`src/booking/repositories/interfaces.ts`** (`READY_FOR_INTEGRATION`) — Async repository contracts (`SalonSettingsRepository`, `ProfessionalRepository`, `ServiceRepository`, `ScheduleRepository`, `CustomerRepository`, `AppointmentRepository`, and `BookingDataAdapter`).
- **`src/booking/engine/availability.ts`** (`READY_FOR_INTEGRATION`) — Pure, deterministic slot calculation supporting multi-professional schedules, split shifts, service durations + buffers, schedule exceptions, advance booking windows, and active-appointment exclusion.
- **`src/booking/engine/bookingEngine.ts`** (`READY_FOR_INTEGRATION` with `DEMO_ONLY` in-memory lock) — Orchestrates single-professional and `"ANY"` available specialist queries, booking creation, editing, rescheduling, cancellation, and strict status transition rules.
- **`src/booking/adapters/demo/`** (`DEMO_ONLY`) — Fictional Rosé Reverie seed data, versioned `localStorage` persistence with corrupted-payload recovery, and `resetDemoData()`.

---

## 3. Implementing a Future Production Database Adapter

To connect PostgreSQL, Supabase, Prisma, or a REST API without rewriting booking rules or UI:

1. Create a new adapter directory (e.g., `src/booking/adapters/postgres/`).
2. Implement `BookingDataAdapter` from `src/booking/repositories/interfaces.ts`.
3. Enforce multi-user concurrency at the database layer (transactions + exclusion constraints).
4. Expose `BookingEngine` operations behind server-side Next.js Route Handlers / Server Actions, protecting `/admin` with real authentication (`FUTURE_INTEGRATION`).

---

## 4. Limitations of the Local Demo Implementation

- **No external database connected:** Bookings are never transmitted to a server, emailed, or sent via SMS/WhatsApp.
- **Per-browser persistence:** `localStorage` is scoped to a single browser profile on a single device.
- **In-process concurrency only:** `BookingEngine`'s per-professional mutex coordinates simultaneous actions within one browser runtime, not across separate devices or servers.
- **Demo-only admin access:** `/admin` uses an honest `sessionStorage` gate (`AdminDemoGate`) and is not production-secured.
