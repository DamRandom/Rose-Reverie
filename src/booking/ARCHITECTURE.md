# Rosé Reverie — Database-Agnostic Booking Architecture

> **Important:** Rosé Reverie is a fictional portfolio demonstration brand. **No external database, backend service, or environment variables are required or connected.** All demo booking data runs locally in the browser using seeded data plus `localStorage` persistence.

---

## 1. Architectural Overview

The booking layer under `src/booking/` follows a clean **Ports & Adapters (Hexagonal)** architecture separating business rules from storage:

```
UI / Application Layer (future Phase 3.2+)
          │
          ▼
   BookingEngine            ← src/booking/engine/bookingEngine.ts
   + Availability Engine    ← src/booking/engine/availability.ts
          │  (depends ONLY on interfaces)
          ▼
  BookingDataAdapter        ← src/booking/repositories/interfaces.ts
          │
    ┌─────┴──────────────────────────┐
    ▼                                ▼
DemoBookingAdapter           Future Production Adapter
(Seeded + localStorage)      (PostgreSQL / Supabase / Prisma / REST)
```

- **`src/booking/domain/models.ts`** — Pure, database-agnostic TypeScript domain models (`SalonSettings`, `Professional`, `Service`, `ProfessionalService`, `Customer`, `BusinessHours`, `ScheduleException`, `Appointment`, `PaymentSummary`, `TimeSlot`, `BookingError`).
- **`src/booking/repositories/interfaces.ts`** — Async repository contracts (`SalonSettingsRepository`, `ProfessionalRepository`, `ServiceRepository`, `ScheduleRepository`, `CustomerRepository`, `AppointmentRepository`, and aggregate `BookingDataAdapter`).
- **`src/booking/engine/availability.ts`** — Pure, deterministic slot calculation supporting multi-professional schedules, split shifts, duration + buffer times, schedule exceptions (`HOLIDAY`, `DAY_OFF`, `TEMPORARY_CLOSURE`, `SPECIAL_HOURS`, `BLOCKED_PERIOD`), advance booking horizons, and active-appointment exclusion.
- **`src/booking/engine/bookingEngine.ts`** — Storage-independent `BookingEngine` orchestrating availability queries, booking creation (website & manual sources), cancellation, rescheduling, status updates, safe guest customer resolution, and in-process per-professional locking.
- **`src/booking/adapters/demo/`** — Self-contained local demo adapter (`seedData.ts`, `storage.ts`, `demoAdapter.ts`).

---

## 2. Demo Persistence & Reset Behavior

- **Seed vs. User Data Separation:** `seedData.ts` defines an immutable, clearly fictional Rosé Reverie salon snapshot (3 professionals, 5 services, split-shift business hours, 1 sample blocked period, 2 fictional demo customers, and 2 demo appointments). User-created bookings, customers, exceptions, and status overrides are stored separately in a versioned delta envelope (`DemoPersistedDelta`, `schemaVersion: 1`) under `localStorage` key `rose-reverie:booking-demo:v1`.
- **Safe Storage Recovery:** `loadPersistedDelta()` validates JSON structure and `schemaVersion`. Corrupted or outdated `localStorage` payloads are discarded cleanly without throwing, and restricted/SSR environments fall back automatically to `MemoryStorage`.
- **Controlled Reset:** `DemoBookingAdapter.resetDemoData()` clears the persisted delta and restores the initial seed snapshot. It lives on the adapter (not on customer-facing booking actions) so future admin/demo panels can expose it safely.

---

## 3. Implementing a Future Database Adapter

To connect PostgreSQL, Supabase, Prisma, or a REST API in a future phase without modifying `BookingEngine` or UI components:

1. Create a new adapter directory (e.g., `src/booking/adapters/postgres/` or `src/booking/adapters/supabase/`).
2. Implement the `BookingDataAdapter` interface from `src/booking/repositories/interfaces.ts`.
3. Enforce multi-user concurrency at the database layer (e.g., PostgreSQL transactions + GiST exclusion constraint on `(professional_id, occupied_range)`).
4. Pass your new adapter into `new BookingEngine(productionAdapter)`.

---

## 4. Limitations of the Local Demo Implementation

- **No external database connected:** Bookings are never transmitted to a server, confirmed by email/SMS, or visible to other visitors.
- **Per-browser persistence:** `localStorage` is scoped to a single browser profile on a single device; there is no cross-device synchronization.
- **In-process concurrency only:** `BookingEngine`'s per-professional async mutex prevents simultaneous overlapping bookings within the same JS runtime, but cannot coordinate concurrent requests across multiple browsers or servers (which requires a real database adapter).
