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

export type PaymentType =
  | "DEPOSIT"
  | "FULL_PREPAYMENT"
  | "BALANCE"
  | "REFUND";

export type AdminRole = "OWNER" | "MANAGER" | "STAFF";

export type DepositType = "PERCENTAGE" | "FIXED";

export interface SalonSettingsRecord {
  id: string;
  name: string;
  description: string | null;
  email: string | null;
  phone: string | null;
  whatsapp_number: string | null;
  address_line: string | null;
  city: string | null;
  country: string | null;
  timezone: string;
  currency: string;
  slot_interval_minutes: 5 | 10 | 15 | 20 | 30 | 60;
  min_advance_booking_minutes: number;
  max_advance_booking_days: number;
  default_buffer_minutes: number;
  auto_confirm_website_bookings: boolean;
  cancellation_policy: string | null;
  cancellation_window_hours: number;
  deposits_enabled: boolean;
  default_deposit_type: DepositType;
  default_deposit_value: number;
  created_at: string;
  updated_at: string;
}

export interface ProfessionalRecord {
  id: string;
  slug: string;
  name: string;
  role_title: string | null;
  description: string | null;
  profile_image_url: string | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ServiceRecord {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  category: string;
  duration_minutes: number;
  buffer_minutes: number;
  price: number;
  deposit_required: boolean;
  deposit_amount: number | null;
  is_active: boolean;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProfessionalServiceRecord {
  professional_id: string;
  service_id: string;
  custom_duration_minutes: number | null;
  custom_buffer_minutes: number | null;
  custom_price: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CustomerRecord {
  id: string;
  full_name: string;
  phone: string | null;
  email: string | null;
  preferred_locale: "fr" | "en" | "es";
  whatsapp_opt_in: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface BusinessHourRecord {
  id: string;
  professional_id: string;
  weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6;
  start_time: string;
  end_time: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ScheduleExceptionRecord {
  id: string;
  professional_id: string | null;
  exception_type: ScheduleExceptionType;
  exception_date: string;
  start_time: string | null;
  end_time: string | null;
  is_working_override: boolean;
  reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface AppointmentRecord {
  id: string;
  reference_code: string;
  customer_id: string;
  professional_id: string;
  service_id: string;
  starts_at: string;
  ends_at: string;
  occupied_until: string;
  status: AppointmentStatus;
  booking_source: BookingSource;
  service_price_snapshot: number;
  currency_snapshot: string;
  duration_minutes_snapshot: number;
  buffer_minutes_snapshot: number;
  deposit_required_amount: number;
  payment_status: PaymentStatus;
  customer_notes: string | null;
  internal_notes: string | null;
  cancelled_at: string | null;
  cancellation_reason: string | null;
  created_by_user_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface AppointmentPaymentRecord {
  id: string;
  appointment_id: string;
  payment_type: PaymentType;
  status: PaymentStatus;
  amount: number;
  currency: string;
  provider: string | null;
  provider_payment_id: string | null;
  provider_checkout_id: string | null;
  refunded_amount: number;
  refund_reference: string | null;
  paid_at: string | null;
  refunded_at: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

/** Row returned by public.get_available_slots(...) */
export interface AvailableSlot {
  slot_start: string;
  slot_end: string;
  occupied_until: string;
  local_start: string;
  local_end: string;
}

/** Input payload for public.create_booking_atomic(...) */
export interface CreateBookingInput {
  professional_id: string;
  service_id: string;
  starts_at: string;
  customer_full_name: string;
  customer_phone?: string | null;
  customer_email?: string | null;
  customer_locale?: "fr" | "en" | "es";
  customer_notes?: string | null;
  internal_notes?: string | null;
  booking_source?: BookingSource;
  status?: AppointmentStatus | null;
  created_by_user_id?: string | null;
}

/** Row returned by public.create_booking_atomic(...) */
export interface CreatedBookingResult {
  appointment_id: string;
  reference_code: string;
  customer_id: string;
  status: AppointmentStatus;
  starts_at: string;
  ends_at: string;
  occupied_until: string;
  service_price_snapshot: number;
  currency_snapshot: string;
  deposit_required_amount: number;
}
