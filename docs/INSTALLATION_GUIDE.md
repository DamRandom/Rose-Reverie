# Rosé Reverie — Installation & Customization Guide

## 1. Prerequisites

- **Node.js:** `v20.11+` or `v22.x` LTS (verified on `Node v22.15.0`)
- **Package Manager:** `npm` (included with Node.js)
- **External Credentials:** **None required** for local development, build, tests, or demo mode.

---

## 2. Installation & Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Start local development server (http://localhost:3000)
npm run dev
```

### Production Build & Startup

```bash
# Run automated checks
npm test
npx tsc --noEmit
npm run lint

# Build production bundle
npm run build

# Start production server (http://localhost:3000)
npm run start
```

> **Note on Google Fonts during `npm run build`:** `next/font/google` fetches `Cormorant Garamond` and `DM Sans` at build time, so outbound HTTPS access to `fonts.googleapis.com` is required during `npm run build`.

---

## 3. Project Structure

```text
src/
├── app/
│   ├── layout.tsx                   # Root HTML, fonts, SEO metadata, JSON-LD, Providers
│   ├── robots.ts / sitemap.ts       # SEO metadata routes (driven by NEXT_PUBLIC_SITE_URL)
│   ├── (page)/
│   │   ├── layout.tsx               # Public website Navbar + Footer shell
│   │   ├── page.tsx                 # Server-rendered homepage sections
│   │   └── globals.css              # Design tokens (:root CSS variables) & utility styles
│   └── admin/
│       ├── layout.tsx               # Admin shell (noindex, nofollow)
│       └── page.tsx                 # /admin operational dashboard
├── booking/                         # Database-agnostic booking domain & demo adapter
│   ├── domain/models.ts             # Pure TypeScript domain models
│   ├── repositories/interfaces.ts   # Replaceable BookingDataAdapter contracts
│   ├── engine/                      # Availability & BookingEngine logic
│   ├── adapters/demo/               # Fictional seedData, safe localStorage, DemoBookingAdapter
│   ├── runtime.ts                   # Shared client singleton (DEMO_ONLY)
│   ├── __tests__/bookingEngine.test.ts
│   ├── ARCHITECTURE.md
│   └── INTEGRATION_STATUS.md
├── components/
│   ├── admin/                       # AdminDemoGate, AdminDashboard, ManualBookingModal, AppointmentDetailModal
│   ├── booking/                     # BookingCalendar
│   ├── layout/                      # Navbar, Footer
│   ├── sections/                    # Hero, About, History, Services, Video, Team, Testimonials, Booking
│   └── ui/                          # SectionLabel, Spinner
├── config/site.ts                   # Centralized brand, media, contact, locale & booking defaults
├── context/                         # LanguageContext, BookingContext
├── data/services.ts                 # Featured service IDs & editorial card images
└── locales/dictionaries.ts          # Complete FR / EN / ES copy dictionaries
```

---

## 4. Key Configuration & Customization Locations

### A. Brand Identity, Contact, Media & Booking Defaults
Edit **[`src/config/site.ts`](../src/config/site.ts)**:
- `name`, `brandPrefix`, `brandSuffix`, `foundedYear`, `isDemoBrand`
- `defaultLocale` (`"fr" | "en" | "es"`) and `supportedLocales`
- `logo.horizontal`, `logo.emblem`, `ogImage`, and `media` (`heroImage`, `aboutMainImage`, `aboutDetailImage`, `videos`)
- `contact` (`email`, `phone`, `whatsappNumber`, `addressLine`, `city`, `country`, `locationLabel`, `socials`)
- `bookingDefaults` (`timezone`, `currency`, `slotIntervalMinutes`, `minAdvanceBookingMinutes`, `maxAdvanceBookingDays`, `cancellationPolicy`, `depositsEnabled`)
- `demoShowcase` (`teamNames`, `teamInitials`, `testimonialNames`, `testimonialInitials`)

### B. Colors & Typography
- **Palette:** Edit `:root` CSS variables in [`src/app/(page)/globals.css`](../src/app/(page)/globals.css) (`--color-bg`, `--color-fg`, `--color-primary`, `--color-primary-text`, `--color-primary-dark`, `--color-accent`, `--color-muted`, `--color-border`).
- **Typography:** Change the Google Font imports in [`src/app/layout.tsx`](../src/app/layout.tsx) and matching `fontFamily` variables in [`tailwind.config.ts`](../tailwind.config.ts).

### C. Services, Prices, Specialists & Business Hours
- Featured homepage service images & order: [`src/data/services.ts`](../src/data/services.ts)
- Seeded demo catalog, durations, prices, specialist capabilities, and split-shift schedules: [`src/booking/adapters/demo/seedData.ts`](../src/booking/adapters/demo/seedData.ts)

### D. Translations (`FR` / `EN` / `ES`)
- All UI and marketing copy lives in [`src/locales/dictionaries.ts`](../src/locales/dictionaries.ts).
- **Change default language:** Update `siteConfig.defaultLocale` in `src/config/site.ts` and `<html lang="...">` in `src/app/layout.tsx`.
- **Add or remove a language:** Update `SupportedLocale` in `src/booking/domain/models.ts`, `siteConfig.supportedLocales`, `dictionaries.ts`, and `LANGUAGES` in `src/components/layout/Navbar.tsx`.
- **Note on `/admin` copy:** The administrative dashboard (`/admin`) is currently authored in English; extract its labels to `dictionaries.ts` if multi-language admin UI is desired.

### E. Replacing Assets
1. Place optimized logos/photos/videos inside `public/` (avoid `&` characters in new folder names).
2. Update the corresponding paths in `src/config/site.ts` and `src/data/services.ts`.
3. See [`ASSET_LICENSE_AUDIT.md`](./ASSET_LICENSE_AUDIT.md) for assets that **must** be replaced before commercial launch.

---

## 5. Resetting Demo Data

1. Navigate to `/admin` and click **Enter Admin Demo**.
2. Click **Reset Demo** in the top operational bar and confirm **Restore Seed**.
3. Alternatively, clear `localStorage` key `rose-reverie:booking-demo:v1` in browser DevTools.

---

## 6. Common Troubleshooting

- **`next build` fails fetching Google Fonts:** Ensure your build environment has internet access to `fonts.googleapis.com` (or switch to `next/font/local` with self-hosted `.woff2` files).
- **Canonical URL / Sitemap empty:** Set `NEXT_PUBLIC_SITE_URL=https://your-domain.com` in your production hosting environment before building.
- **Bookings disappear when switching browsers/devices:** Expected in `DEMO_ONLY` mode — bookings are stored in browser `localStorage` until a real database adapter is connected.
