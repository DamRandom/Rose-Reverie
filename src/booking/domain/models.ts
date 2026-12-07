export type AppointmentStatus =
  | "PENDING"
  | "CONFIRMED"
  | "CANCELLED"
  | "COMPLETED"
  | "NO_SHOW";

export type BookingSource =
  | "WEBSITE"
  | "ADMIN"
  | "WHATSAPP"
  | "PHONE"
  | "OTHER";

export type ScheduleExceptionType =
  | "HOLIDAY"
  | "DAY_OFF"
  | "TEMPORARY_CLOSURE"
  | "SPECIAL_HOURS"
  | "BLOCKED_PERIOD";

export type PaymentStatus =
  | "NOT_REQUIRED"
  | "UNPAID"
  | "DEPOSIT_PAID"
  | "PAID"
  | "PARTIALLY_REFUNDED"
  | "REFUNDED"
  | "FAILED";

export type DepositType = "PERCENTAGE" | "FIXED";

export type SupportedLocale = "fr" | "en" | "es";

/** 0 = Sunday, 1 = Monday, ..., 6 = Saturday */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Local wall-clock time string in "HH:mm" 24-hour format */
export type LocalTimeString = string;

/** Local calendar date string in "YYYY-MM-DD" format */
export type LocalDateString = string;

/** ISO-8601 timestamp string */
export type IsoTimestamp = string;

export interface SalonSettings {
  id: string;
  name: string;
  description: string;
  email: string;
  phone: string | null;
  whatsappNumber: string | null;
  timezone: string;
  currency: string;
  slotIntervalMinutes: 5 | 10 | 15 | 20 | 30 | 60;
  minAdvanceBookingMinutes: number;
  maxAdvanceBookingDays: number;
  defaultBufferMinutes: number;
  autoConfirmWebsiteBookings: boolean;
  cancellationPolicy: string;
  cancellationWindowHours: number;
  depositsEnabled: boolean;
  defaultDepositType: DepositType;
  defaultDepositValue: number;
}

export interface Professional {
  id: string;
  slug: string;
  name: string;
  roleTitle: string;
  description: string;
  profileImageUrl: string | null;
  isActive: boolean;
  displayOrder: number;
}

export interface Service {
  id: string;
  slug: string;
  name: string;
  description: string;
  category: string;
  durationMinutes: number;
  bufferMinutes: number;
  price: number;
  depositRequired: boolean;
  depositAmount: number | null;
  isActive: boolean;
  displayOrder: number;
}

export interface ProfessionalService {
  professionalId: string;
  serviceId: string;
  customDurationMinutes: number | null;
  customBufferMinutes: number | null;
  customPrice: number | null;
  isActive: boolean;
}

export interface Customer {
  id: string;
  fullName: string;
  phone: string | null;
  email: string | null;
  preferredLocale: SupportedLocale;
  whatsappOptIn: boolean;
  notes: string | null;
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
}

export interface BusinessHours {
  id: string;
  professionalId: string;
  weekday: Weekday;
  startTime: LocalTimeString;
  endTime: LocalTimeString;
  isActive: boolean;
}

export interface ScheduleException {
  id: string;
  /** null applies to the entire salon; non-null applies to a specific professional */
  professionalId: string | null;
  type: ScheduleExceptionType;
  date: LocalDateString;
  /** Both null means a full-day exception */
  startTime: LocalTimeString | null;
  endTime: LocalTimeString | null;
  /** true only for SPECIAL_HOURS */
  isWorkingOverride: boolean;
  reason: string | null;
}

export interface PaymentSummary {
  status: PaymentStatus;
  depositRequiredAmount: number;
  paidAmount: number;
  refundedAmount: number;
  providerReference: string | null;
}

export interface Appointment {
  id: string;
  referenceCode: string;
  customerId: string;
  professionalId: string;
  serviceId: string;
  date: LocalDateString;
  startTime: LocalTimeString;
  endTime: LocalTimeString;
  occupiedUntilTime: LocalTimeString;
  startsAt: IsoTimestamp;
  endsAt: IsoTimestamp;
  occupiedUntil: IsoTimestamp;
  status: AppointmentStatus;
  source: BookingSource;
  servicePriceSnapshot: number;
  currencySnapshot: string;
  durationMinutesSnapshot: number;
  bufferMinutesSnapshot: number;
  payment: PaymentSummary;
  customerNotes: string | null;
  internalNotes: string | null;
  cancelledAt: IsoTimestamp | null;
  cancellationReason: string | null;
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
}

export interface TimeSlot {
  date: LocalDateString;
  startTime: LocalTimeString;
  endTime: LocalTimeString;
  occupiedUntilTime: LocalTimeString;
  startsAt: IsoTimestamp;
  endsAt: IsoTimestamp;
  occupiedUntil: IsoTimestamp;
}

export interface AggregatedTimeSlot extends TimeSlot {
  availableProfessionalIds: string[];
  recommendedProfessionalId: string;
}

export const ANY_PROFESSIONAL_ID = "ANY" as const;

export interface AvailabilityQuery {
  professionalId: string;
  serviceId: string;
  date: LocalDateString;
  /** Defaults to true for website bookings; false allows admin overrides */
  enforceAdvanceWindow?: boolean;
  /** Used when rescheduling so an appointment does not conflict with itself */
  ignoreAppointmentId?: string;
  /** Optional clock injection for deterministic testing */
  now?: Date;
}

export interface BookingCustomerInput {
  fullName: string;
  phone?: string | null;
  email?: string | null;
  preferredLocale?: SupportedLocale;
  whatsappOptIn?: boolean;
}

export interface CreateBookingRequest {
  /** Specific professional ID or "ANY" to auto-assign an eligible available professional */
  professionalId: string;
  serviceId: string;
  date: LocalDateString;
  startTime: LocalTimeString;
  customer: BookingCustomerInput;
  source?: BookingSource;
  status?: "PENDING" | "CONFIRMED";
  customerNotes?: string | null;
  internalNotes?: string | null;
  now?: Date;
}

export interface EditAppointmentRequest {
  appointmentId: string;
  professionalId?: string;
  serviceId?: string;
  customer?: {
    fullName?: string;
    phone?: string | null;
    email?: string | null;
  };
  customerNotes?: string | null;
  internalNotes?: string | null;
  now?: Date;
}

export interface RescheduleAppointmentRequest {
  appointmentId: string;
  newDate: LocalDateString;
  newStartTime: LocalTimeString;
  newProfessionalId?: string;
  enforceAdvanceWindow?: boolean;
  now?: Date;
}

export interface AppointmentFilter {
  professionalId?: string;
  customerId?: string;
  date?: LocalDateString;
  statuses?: AppointmentStatus[];
  source?: BookingSource;
}

export type BookingErrorCode =
  | "INVALID_INPUT"
  | "PROFESSIONAL_NOT_FOUND"
  | "SERVICE_NOT_FOUND"
  | "INVALID_PROFESSIONAL_SERVICE"
  | "APPOINTMENT_NOT_FOUND"
  | "SLOT_UNAVAILABLE"
  | "OUTSIDE_WORKING_HOURS"
  | "INVALID_STATUS_TRANSITION";

export class BookingError extends Error {
  readonly code: BookingErrorCode;

  constructor(code: BookingErrorCode, message: string) {
    super(message);
    this.name = "BookingError";
    this.code = code;
  }
}

export const ACTIVE_OCCUPYING_STATUSES: readonly AppointmentStatus[] = [
  "PENDING",
  "CONFIRMED",
  "COMPLETED",
];
