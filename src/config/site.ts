import type { DepositType, SupportedLocale } from "../booking/domain/models";

/**
 * Centralized Buyer & White-Label Configuration (READY_FOR_INTEGRATION).
 *
 * Replace the values in this file (alongside `src/locales/dictionaries.ts`,
 * `src/booking/adapters/demo/seedData.ts`, and `src/app/(page)/globals.css`)
 * to rebrand the application for a real salon without editing individual UI components.
 */
export const siteConfig = {
  /** Brand identity */
  name: "Rosé Reverie",
  brandPrefix: "Rosé",
  brandSuffix: "Reverie",
  foundedYear: "2025",
  /** Set to false once real business information and production integrations are connected */
  isDemoBrand: true,

  /** Internationalization */
  defaultLocale: "fr" as SupportedLocale,
  supportedLocales: ["fr", "en", "es"] as readonly SupportedLocale[],

  /**
   * Set NEXT_PUBLIC_SITE_URL in production (e.g. https://your-salon.com)
   * to enable canonical URLs, absolute Open Graph URLs, and sitemap entries.
   */
  url: process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || undefined,

  /** Brand logos & editorial media paths (replace files in /public and update paths here) */
  ogImage: "/images/Pink&White/woman-2593366.jpg",
  logo: {
    horizontal: "/logo/logo1.png",
    emblem: "/logo/logo.png",
  },
  media: {
    heroImage: "/images/Pink&White/woman-2593366.jpg",
    aboutMainImage: "/images/Pink&White/5a199921-7783-4d04-890c-8ee34c032a99.jpg",
    aboutDetailImage: "/images/Pink&White/pink-hair-1450045.jpg",
    videos: [
      {
        src: "/videos/video1.mp4",
        poster: "/images/Pink&White/girl-2189247.jpg",
        numeral: "01",
      },
      {
        src: "/videos/video2.mp4",
        poster: "/images/Pink&White/5a199921-7783-4d04-890c-8ee34c032a99.jpg",
        numeral: "02",
      },
      {
        src: "/videos/video3.mp4",
        poster: "/images/Pink&White/pink-hair-1450045.jpg",
        numeral: "03",
      },
    ] as const,
  },

  /**
   * Configurable business contact details.
   * Intentionally generic/null for this demonstration brand so no fictitious
   * real-world address, phone number, or operating hours are fabricated.
   */
  contact: {
    email: "contact@rose-reverie.example",
    phone: null as string | null,
    whatsappNumber: null as string | null,
    addressLine: null as string | null,
    city: null as string | null,
    country: null as string | null,
    locationLabel: {
      fr: "Concept Démonstration · Sur rendez-vous",
      en: "Demonstration Concept · By appointment",
      es: "Concepto Demostración · Con cita previa",
    } as Record<SupportedLocale, string>,
    socials: {
      instagram: null as string | null,
      tiktok: null as string | null,
      facebook: null as string | null,
    },
  },

  /**
   * Default booking engine & salon policy parameters.
   * Consumed by DemoBookingAdapter seed settings and reusable as defaults for a DB adapter.
   */
  bookingDefaults: {
    timezone: "Europe/Paris",
    currency: "EUR",
    slotIntervalMinutes: 15 as 5 | 10 | 15 | 20 | 30 | 60,
    minAdvanceBookingMinutes: 60,
    maxAdvanceBookingDays: 60,
    defaultBufferMinutes: 0,
    autoConfirmWebsiteBookings: false,
    cancellationPolicy:
      "Demo policy: appointments may be cancelled or rescheduled up to 24 hours in advance.",
    cancellationWindowHours: 24,
    depositsEnabled: false,
    defaultDepositType: "PERCENTAGE" as DepositType,
    defaultDepositValue: 20,
  },

  /**
   * DEMO_ONLY fictional presentation names for the Team and Testimonials sections.
   * Replace with real salon stylists and verified client testimonials before launch.
   */
  demoShowcase: {
    teamNames: ["Sophie Laurent", "Camille Dubois", "Isabelle Morel"] as const,
    teamInitials: ["SL", "CD", "IM"] as const,
    testimonialNames: ["Élodie Martin", "Luc Moreau", "Claire Bernard"] as const,
    testimonialInitials: ["É", "L", "C"] as const,
  },
} as const;
