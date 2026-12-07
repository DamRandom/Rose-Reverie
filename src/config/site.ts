export const siteConfig = {
  name: "Rosé Reverie",
  brandPrefix: "Rosé",
  brandSuffix: "Reverie",
  foundedYear: "2025",
  isDemoBrand: true,
  defaultLocale: "fr" as const,
  /**
   * Set NEXT_PUBLIC_SITE_URL in production (e.g. https://rose-reverie.com)
   * to enable canonical URLs, absolute Open Graph URLs, and sitemap entries.
   */
  url: process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || undefined,
  ogImage: "/images/Pink&White/woman-2593366.jpg",
  logo: {
    horizontal: "/logo/logo1.png",
    emblem: "/logo/logo.png",
  },
  /**
   * Configurable business contact fields.
   * Left intentionally generic/null for this demonstration brand so no
   * fictitious street address, phone number, or operating hours are fabricated.
   */
  contact: {
    email: "contact@rose-reverie.example",
    phone: null as string | null,
    locationLabel: {
      fr: "Concept Démonstration · Sur rendez-vous",
      en: "Demonstration Concept · By appointment",
      es: "Concepto Demostración · Con cita previa",
    },
    socials: {
      instagram: null as string | null,
      tiktok: null as string | null,
      facebook: null as string | null,
    },
  },
} as const;
