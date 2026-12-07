import type {
  Appointment,
  BusinessHours,
  Customer,
  LocalDateString,
  Professional,
  ProfessionalService,
  SalonSettings,
  ScheduleException,
  Service,
  Weekday,
} from "../../domain/models";
import { addDaysToDate, localDateTimeToIso } from "../../engine/timeUtils";

export interface DemoSeedSnapshot {
  salonSettings: SalonSettings;
  professionals: Professional[];
  services: Service[];
  professionalServices: ProfessionalService[];
  businessHours: BusinessHours[];
  scheduleExceptions: ScheduleException[];
  customers: Customer[];
  appointments: Appointment[];
}

export const DEMO_SALON_SETTINGS: SalonSettings = {
  id: "salon_rose_reverie_demo",
  name: "Rosé Reverie",
  description:
    "Demonstration luxury hair & beauty salon — all records are local browser demo data.",
  email: "contact@rose-reverie.example",
  phone: null,
  whatsappNumber: null,
  timezone: "Europe/Paris",
  currency: "EUR",
  slotIntervalMinutes: 15,
  minAdvanceBookingMinutes: 60,
  maxAdvanceBookingDays: 60,
  defaultBufferMinutes: 0,
  autoConfirmWebsiteBookings: false,
  cancellationPolicy:
    "Demo policy: appointments may be cancelled or rescheduled up to 24 hours in advance.",
  cancellationWindowHours: 24,
  depositsEnabled: false,
  defaultDepositType: "PERCENTAGE",
  defaultDepositValue: 20,
};

export const DEMO_PROFESSIONALS: Professional[] = [
  {
    id: "pro_sophie",
    slug: "sophie-laurent",
    name: "Sophie Laurent",
    roleTitle: "Master Colorist & Hair Stylist",
    description: "Specializes in bespoke balayage, dimensional color, and editorial cuts.",
    profileImageUrl: null,
    isActive: true,
    displayOrder: 1,
  },
  {
    id: "pro_camille",
    slug: "camille-dubois",
    name: "Camille Dubois",
    roleTitle: "Senior Hair Stylist",
    description: "Precision haircuts, event styling, and restorative deep hair rituals.",
    profileImageUrl: null,
    isActive: true,
    displayOrder: 2,
  },
  {
    id: "pro_isabelle",
    slug: "isabelle-morel",
    name: "Isabelle Morel",
    roleTitle: "Nail Artist & Care Specialist",
    description: "Refined classic manicure, nail art, and soothing hand treatments.",
    profileImageUrl: null,
    isActive: true,
    displayOrder: 3,
  },
];

export const DEMO_SERVICES: Service[] = [
  {
    id: "haircut",
    slug: "haircut",
    name: "Coupe de Cheveux",
    description: "Tailored haircut, scalp massage, and signature blowout finish.",
    category: "Hair",
    durationMinutes: 60,
    bufferMinutes: 15,
    price: 75,
    depositRequired: false,
    depositAmount: null,
    isActive: true,
    displayOrder: 1,
  },
  {
    id: "styling",
    slug: "styling",
    name: "Coiffure & Style",
    description: "Editorial waves, sleek blowout, or bespoke occasion updo.",
    category: "Hair",
    durationMinutes: 45,
    bufferMinutes: 15,
    price: 60,
    depositRequired: false,
    depositAmount: null,
    isActive: true,
    displayOrder: 2,
  },
  {
    id: "color",
    slug: "color",
    name: "Coloration & Balayage",
    description: "Custom dimensional color or hand-painted balayage with gloss.",
    category: "Color",
    durationMinutes: 120,
    bufferMinutes: 15,
    price: 165,
    depositRequired: false,
    depositAmount: null,
    isActive: true,
    displayOrder: 3,
  },
  {
    id: "deep-treatment",
    slug: "deep-treatment",
    name: "Soin Profond",
    description: "Intensive botanical repair ritual with steam infusion.",
    category: "Treatment",
    durationMinutes: 45,
    bufferMinutes: 0,
    price: 55,
    depositRequired: false,
    depositAmount: null,
    isActive: true,
    displayOrder: 4,
  },
  {
    id: "manicure",
    slug: "manicure",
    name: "Manucure Classique",
    description: "Cuticle care, shaping, hydration, and high-gloss finish.",
    category: "Nails",
    durationMinutes: 45,
    bufferMinutes: 0,
    price: 45,
    depositRequired: false,
    depositAmount: null,
    isActive: true,
    displayOrder: 5,
  },
];

export const DEMO_PROFESSIONAL_SERVICES: ProfessionalService[] = [
  // Sophie: Haircut, Styling, Color (master specialist), Deep Treatment
  {
    professionalId: "pro_sophie",
    serviceId: "haircut",
    customDurationMinutes: null,
    customBufferMinutes: null,
    customPrice: 85,
    isActive: true,
  },
  {
    professionalId: "pro_sophie",
    serviceId: "styling",
    customDurationMinutes: null,
    customBufferMinutes: null,
    customPrice: null,
    isActive: true,
  },
  {
    professionalId: "pro_sophie",
    serviceId: "color",
    customDurationMinutes: null,
    customBufferMinutes: null,
    customPrice: null,
    isActive: true,
  },
  {
    professionalId: "pro_sophie",
    serviceId: "deep-treatment",
    customDurationMinutes: null,
    customBufferMinutes: null,
    customPrice: null,
    isActive: true,
  },
  // Camille: Haircut, Styling, Deep Treatment (does not offer Color or Manicure)
  {
    professionalId: "pro_camille",
    serviceId: "haircut",
    customDurationMinutes: null,
    customBufferMinutes: null,
    customPrice: null,
    isActive: true,
  },
  {
    professionalId: "pro_camille",
    serviceId: "styling",
    customDurationMinutes: null,
    customBufferMinutes: null,
    customPrice: null,
    isActive: true,
  },
  {
    professionalId: "pro_camille",
    serviceId: "deep-treatment",
    customDurationMinutes: 30,
    customBufferMinutes: 15,
    customPrice: null,
    isActive: true,
  },
  // Isabelle: Manicure only
  {
    professionalId: "pro_isabelle",
    serviceId: "manicure",
    customDurationMinutes: null,
    customBufferMinutes: null,
    customPrice: null,
    isActive: true,
  },
];

function buildSplitShiftWeek(
  professionalId: string,
  weekdays: Weekday[],
  morning: [string, string],
  afternoon: [string, string]
): BusinessHours[] {
  const rows: BusinessHours[] = [];
  for (const weekday of weekdays) {
    rows.push({
      id: `bh_${professionalId}_${weekday}_am`,
      professionalId,
      weekday,
      startTime: morning[0],
      endTime: morning[1],
      isActive: true,
    });
    rows.push({
      id: `bh_${professionalId}_${weekday}_pm`,
      professionalId,
      weekday,
      startTime: afternoon[0],
      endTime: afternoon[1],
      isActive: true,
    });
  }
  return rows;
}

/**
 * Generates realistic split-shift schedules:
 * - Sophie: Tue-Sat (2..6), 09:30-13:00 & 14:00-18:30
 * - Camille: Mon-Fri (1..5), 09:00-12:30 & 13:30-18:00
 * - Isabelle: Tue-Sat (2..6), 10:00-13:30 & 14:30-19:00
 */
export const DEMO_BUSINESS_HOURS: BusinessHours[] = [
  ...buildSplitShiftWeek("pro_sophie", [2, 3, 4, 5, 6], ["09:30", "13:00"], ["14:00", "18:30"]),
  ...buildSplitShiftWeek("pro_camille", [1, 2, 3, 4, 5], ["09:00", "12:30"], ["13:30", "18:00"]),
  ...buildSplitShiftWeek("pro_isabelle", [2, 3, 4, 5, 6], ["10:00", "13:30"], ["14:30", "19:00"]),
];

/**
 * Builds an immutable initial seed snapshot relative to `anchorDate` (YYYY-MM-DD)
 * so demo appointments remain in the near future without containing any real PII.
 */
export function createDemoSeedSnapshot(anchorDate: LocalDateString): DemoSeedSnapshot {
  const sampleDate = addDaysToDate(anchorDate, 2);
  const blockedDate = addDaysToDate(anchorDate, 5);
  const createdAt = `${anchorDate}T08:00:00.000Z`;
  const tz = DEMO_SALON_SETTINGS.timezone;

  const customers: Customer[] = [
    {
      id: "seed_cust_1",
      fullName: "Demo Client — Claire B.",
      phone: null,
      email: "claire.demo@rose-reverie.example",
      preferredLocale: "fr",
      whatsappOptIn: false,
      notes: "Fictional seed customer for portfolio demonstration.",
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: "seed_cust_2",
      fullName: "Demo Client — Maya L.",
      phone: null,
      email: "maya.demo@rose-reverie.example",
      preferredLocale: "en",
      whatsappOptIn: false,
      notes: "Fictional seed customer for portfolio demonstration.",
      createdAt,
      updatedAt: createdAt,
    },
  ];

  const appointments: Appointment[] = [
    {
      id: "seed_appt_1",
      referenceCode: "RR-DEMO0001",
      customerId: "seed_cust_1",
      professionalId: "pro_sophie",
      serviceId: "haircut",
      date: sampleDate,
      startTime: "10:00",
      endTime: "11:00",
      occupiedUntilTime: "11:15",
      startsAt: localDateTimeToIso(sampleDate, "10:00", tz),
      endsAt: localDateTimeToIso(sampleDate, "11:00", tz),
      occupiedUntil: localDateTimeToIso(sampleDate, "11:15", tz),
      status: "CONFIRMED",
      source: "WEBSITE",
      servicePriceSnapshot: 85,
      currencySnapshot: "EUR",
      durationMinutesSnapshot: 60,
      bufferMinutesSnapshot: 15,
      payment: {
        status: "NOT_REQUIRED",
        depositRequiredAmount: 0,
        paidAmount: 0,
        refundedAmount: 0,
        providerReference: null,
      },
      customerNotes: "Demo seeded booking.",
      internalNotes: null,
      cancelledAt: null,
      cancellationReason: null,
      createdAt,
      updatedAt: createdAt,
    },
    {
      id: "seed_appt_2",
      referenceCode: "RR-DEMO0002",
      customerId: "seed_cust_2",
      professionalId: "pro_camille",
      serviceId: "styling",
      date: sampleDate,
      startTime: "14:00",
      endTime: "14:45",
      occupiedUntilTime: "15:00",
      startsAt: localDateTimeToIso(sampleDate, "14:00", tz),
      endsAt: localDateTimeToIso(sampleDate, "14:45", tz),
      occupiedUntil: localDateTimeToIso(sampleDate, "15:00", tz),
      status: "CONFIRMED",
      source: "ADMIN",
      servicePriceSnapshot: 60,
      currencySnapshot: "EUR",
      durationMinutesSnapshot: 45,
      bufferMinutesSnapshot: 15,
      payment: {
        status: "NOT_REQUIRED",
        depositRequiredAmount: 0,
        paidAmount: 0,
        refundedAmount: 0,
        providerReference: null,
      },
      customerNotes: null,
      internalNotes: "Demo manually scheduled appointment.",
      cancelledAt: null,
      cancellationReason: null,
      createdAt,
      updatedAt: createdAt,
    },
  ];

  const scheduleExceptions: ScheduleException[] = [
    {
      id: "seed_exc_1",
      professionalId: "pro_sophie",
      type: "BLOCKED_PERIOD",
      date: blockedDate,
      startTime: "14:00",
      endTime: "16:00",
      isWorkingOverride: false,
      reason: "Demo editorial photoshoot",
    },
  ];

  return {
    salonSettings: { ...DEMO_SALON_SETTINGS },
    professionals: DEMO_PROFESSIONALS.map((p) => ({ ...p })),
    services: DEMO_SERVICES.map((s) => ({ ...s })),
    professionalServices: DEMO_PROFESSIONAL_SERVICES.map((ps) => ({ ...ps })),
    businessHours: DEMO_BUSINESS_HOURS.map((bh) => ({ ...bh })),
    scheduleExceptions,
    customers,
    appointments,
  };
}
