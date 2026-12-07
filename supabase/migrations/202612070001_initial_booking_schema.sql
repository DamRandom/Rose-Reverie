-- ============================================================================
-- Rosé Reverie — Phase 3.1: Initial Salon Booking Schema
-- Migration: 202612070001_initial_booking_schema.sql
--
-- Requirements covered:
--   - Reusable multi-professional salon configuration & catalog
--   - Guest customers without mandatory Supabase Auth accounts
--   - Per-professional business hours & salon/professional schedule exceptions
--   - Atomic double-booking prevention via PostgreSQL GiST exclusion constraint
--   - Composite FK enforcing valid (professional, service) combinations
--   - Manual bookings (ADMIN, WHATSAPP, PHONE, OTHER) on the same calendar
--   - Future-ready deposit, prepayment, and refund tracking
-- ============================================================================

-- Required extensions
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- ----------------------------------------------------------------------------
-- Enum Types
-- ----------------------------------------------------------------------------
CREATE TYPE public.appointment_status AS ENUM (
  'PENDING',
  'CONFIRMED',
  'CANCELLED',
  'COMPLETED',
  'NO_SHOW'
);

CREATE TYPE public.booking_source AS ENUM (
  'WEBSITE',
  'ADMIN',
  'WHATSAPP',
  'PHONE',
  'OTHER'
);

CREATE TYPE public.schedule_exception_type AS ENUM (
  'HOLIDAY',
  'DAY_OFF',
  'TEMPORARY_CLOSURE',
  'SPECIAL_HOURS',
  'BLOCKED_PERIOD'
);

CREATE TYPE public.payment_status AS ENUM (
  'NOT_REQUIRED',
  'UNPAID',
  'DEPOSIT_PAID',
  'PAID',
  'PARTIALLY_REFUNDED',
  'REFUNDED',
  'FAILED'
);

CREATE TYPE public.payment_type AS ENUM (
  'DEPOSIT',
  'FULL_PREPAYMENT',
  'BALANCE',
  'REFUND'
);

CREATE TYPE public.admin_role AS ENUM (
  'OWNER',
  'MANAGER',
  'STAFF'
);

-- ----------------------------------------------------------------------------
-- Shared Trigger: updated_at
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

-- ----------------------------------------------------------------------------
-- 1. Salon Configuration (Singleton)
-- ----------------------------------------------------------------------------
CREATE TABLE public.salon_settings (
  singleton_guard BOOLEAN PRIMARY KEY DEFAULT TRUE CHECK (singleton_guard),
  id UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2),
  description TEXT,
  email TEXT,
  phone TEXT,
  whatsapp_number TEXT,
  address_line TEXT,
  city TEXT,
  country TEXT,
  timezone TEXT NOT NULL DEFAULT 'Europe/Paris',
  currency CHAR(3) NOT NULL DEFAULT 'EUR' CHECK (currency ~ '^[A-Z]{3}$'),
  slot_interval_minutes SMALLINT NOT NULL DEFAULT 15
    CHECK (slot_interval_minutes IN (5, 10, 15, 20, 30, 60)),
  min_advance_booking_minutes INTEGER NOT NULL DEFAULT 60
    CHECK (min_advance_booking_minutes >= 0),
  max_advance_booking_days INTEGER NOT NULL DEFAULT 60
    CHECK (max_advance_booking_days BETWEEN 1 AND 365),
  default_buffer_minutes SMALLINT NOT NULL DEFAULT 0
    CHECK (default_buffer_minutes >= 0 AND default_buffer_minutes <= 120),
  auto_confirm_website_bookings BOOLEAN NOT NULL DEFAULT FALSE,
  cancellation_policy TEXT,
  cancellation_window_hours SMALLINT NOT NULL DEFAULT 24
    CHECK (cancellation_window_hours >= 0),
  deposits_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  default_deposit_type TEXT NOT NULL DEFAULT 'PERCENTAGE'
    CHECK (default_deposit_type IN ('PERCENTAGE', 'FIXED')),
  default_deposit_value NUMERIC(10, 2) NOT NULL DEFAULT 0
    CHECK (default_deposit_value >= 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_salon_settings_updated_at
  BEFORE UPDATE ON public.salon_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 2. Admin Users (Authorization bridge to Supabase Auth)
-- ----------------------------------------------------------------------------
CREATE TABLE public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.admin_role NOT NULL DEFAULT 'STAFF',
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_admin_users_updated_at
  BEFORE UPDATE ON public.admin_users
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. Professionals
-- ----------------------------------------------------------------------------
CREATE TABLE public.professionals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2),
  role_title TEXT,
  description TEXT,
  profile_image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_professionals_active_order
  ON public.professionals (is_active, display_order, name);

CREATE TRIGGER trg_professionals_updated_at
  BEFORE UPDATE ON public.professionals
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 4. Services
-- ----------------------------------------------------------------------------
CREATE TABLE public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 2),
  description TEXT,
  category TEXT NOT NULL CHECK (char_length(trim(category)) >= 2),
  duration_minutes SMALLINT NOT NULL
    CHECK (duration_minutes > 0 AND duration_minutes <= 480),
  buffer_minutes SMALLINT NOT NULL DEFAULT 0
    CHECK (buffer_minutes >= 0 AND buffer_minutes <= 120),
  price NUMERIC(10, 2) NOT NULL CHECK (price >= 0),
  deposit_required BOOLEAN NOT NULL DEFAULT FALSE,
  deposit_amount NUMERIC(10, 2)
    CHECK (deposit_amount IS NULL OR deposit_amount >= 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_services_active_category_order
  ON public.services (is_active, category, display_order);

CREATE TRIGGER trg_services_updated_at
  BEFORE UPDATE ON public.services
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 5. Professional Services (Capabilities + Optional Overrides)
-- ----------------------------------------------------------------------------
CREATE TABLE public.professional_services (
  professional_id UUID NOT NULL REFERENCES public.professionals(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
  custom_duration_minutes SMALLINT
    CHECK (custom_duration_minutes IS NULL OR (custom_duration_minutes > 0 AND custom_duration_minutes <= 480)),
  custom_buffer_minutes SMALLINT
    CHECK (custom_buffer_minutes IS NULL OR (custom_buffer_minutes >= 0 AND custom_buffer_minutes <= 120)),
  custom_price NUMERIC(10, 2)
    CHECK (custom_price IS NULL OR custom_price >= 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (professional_id, service_id)
);

CREATE INDEX idx_professional_services_service
  ON public.professional_services (service_id, is_active);

CREATE TRIGGER trg_professional_services_updated_at
  BEFORE UPDATE ON public.professional_services
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. Customers (Guest-friendly; no Supabase Auth account required)
-- ----------------------------------------------------------------------------
CREATE TABLE public.customers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) >= 2),
  phone TEXT,
  email TEXT,
  preferred_locale TEXT NOT NULL DEFAULT 'fr'
    CHECK (preferred_locale IN ('fr', 'en', 'es')),
  whatsapp_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT customers_require_contact CHECK (
    (phone IS NOT NULL AND char_length(trim(phone)) >= 5)
    OR (email IS NOT NULL AND char_length(trim(email)) >= 3)
  )
);

CREATE UNIQUE INDEX uq_customers_email_lower
  ON public.customers (lower(trim(email)))
  WHERE email IS NOT NULL;

CREATE INDEX idx_customers_phone
  ON public.customers (phone)
  WHERE phone IS NOT NULL;

CREATE TRIGGER trg_customers_updated_at
  BEFORE UPDATE ON public.customers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 7. Business Hours (Per-professional weekly schedule; supports split shifts)
--    weekday: 0 = Sunday, 1 = Monday, ..., 6 = Saturday (PostgreSQL DOW)
-- ----------------------------------------------------------------------------
CREATE TABLE public.business_hours (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  professional_id UUID NOT NULL REFERENCES public.professionals(id) ON DELETE CASCADE,
  weekday SMALLINT NOT NULL CHECK (weekday BETWEEN 0 AND 6),
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  start_minute INTEGER GENERATED ALWAYS AS (
    (EXTRACT(HOUR FROM start_time)::INTEGER * 60) + EXTRACT(MINUTE FROM start_time)::INTEGER
  ) STORED,
  end_minute INTEGER GENERATED ALWAYS AS (
    (EXTRACT(HOUR FROM end_time)::INTEGER * 60) + EXTRACT(MINUTE FROM end_time)::INTEGER
  ) STORED,
  shift_range INT4RANGE GENERATED ALWAYS AS (
    int4range(
      (EXTRACT(HOUR FROM start_time)::INTEGER * 60) + EXTRACT(MINUTE FROM start_time)::INTEGER,
      (EXTRACT(HOUR FROM end_time)::INTEGER * 60) + EXTRACT(MINUTE FROM end_time)::INTEGER,
      '[)'
    )
  ) STORED,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT business_hours_valid_window CHECK (end_time > start_time),
  CONSTRAINT business_hours_no_overlapping_shifts
    EXCLUDE USING gist (
      professional_id WITH =,
      weekday WITH =,
      shift_range WITH &&
    )
    WHERE (is_active)
);

CREATE INDEX idx_business_hours_lookup
  ON public.business_hours (professional_id, weekday, is_active);

CREATE TRIGGER trg_business_hours_updated_at
  BEFORE UPDATE ON public.business_hours
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 8. Schedule Exceptions (Salon-wide when professional_id IS NULL, or per-pro)
-- ----------------------------------------------------------------------------
CREATE TABLE public.schedule_exceptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  professional_id UUID REFERENCES public.professionals(id) ON DELETE CASCADE,
  exception_type public.schedule_exception_type NOT NULL,
  exception_date DATE NOT NULL,
  start_time TIME,
  end_time TIME,
  is_working_override BOOLEAN NOT NULL DEFAULT FALSE,
  reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT schedule_exceptions_valid_time_pair CHECK (
    (start_time IS NULL AND end_time IS NULL)
    OR (start_time IS NOT NULL AND end_time IS NOT NULL AND end_time > start_time)
  ),
  CONSTRAINT schedule_exceptions_working_override_consistency CHECK (
    (exception_type = 'SPECIAL_HOURS' AND is_working_override = TRUE AND start_time IS NOT NULL AND end_time IS NOT NULL)
    OR (exception_type <> 'SPECIAL_HOURS' AND is_working_override = FALSE)
  )
);

CREATE INDEX idx_schedule_exceptions_date_pro
  ON public.schedule_exceptions (exception_date, professional_id);

CREATE TRIGGER trg_schedule_exceptions_updated_at
  BEFORE UPDATE ON public.schedule_exceptions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 9. Appointments (Protected by GiST exclusion constraint & capability FK)
-- ----------------------------------------------------------------------------
CREATE TABLE public.appointments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_code TEXT NOT NULL UNIQUE
    DEFAULT ('RR-' || upper(substr(encode(gen_random_bytes(4), 'hex'), 1, 8))),
  customer_id UUID NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  professional_id UUID NOT NULL REFERENCES public.professionals(id) ON DELETE RESTRICT,
  service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE RESTRICT,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  occupied_until TIMESTAMPTZ NOT NULL,
  occupied_range TSTZRANGE GENERATED ALWAYS AS (
    tstzrange(starts_at, occupied_until, '[)')
  ) STORED,
  status public.appointment_status NOT NULL DEFAULT 'PENDING',
  booking_source public.booking_source NOT NULL DEFAULT 'WEBSITE',
  service_price_snapshot NUMERIC(10, 2) NOT NULL CHECK (service_price_snapshot >= 0),
  currency_snapshot CHAR(3) NOT NULL DEFAULT 'EUR' CHECK (currency_snapshot ~ '^[A-Z]{3}$'),
  duration_minutes_snapshot SMALLINT NOT NULL CHECK (duration_minutes_snapshot > 0),
  buffer_minutes_snapshot SMALLINT NOT NULL DEFAULT 0 CHECK (buffer_minutes_snapshot >= 0),
  deposit_required_amount NUMERIC(10, 2) NOT NULL DEFAULT 0 CHECK (deposit_required_amount >= 0),
  payment_status public.payment_status NOT NULL DEFAULT 'NOT_REQUIRED',
  customer_notes TEXT,
  internal_notes TEXT,
  cancelled_at TIMESTAMPTZ,
  cancellation_reason TEXT,
  created_by_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT appointments_valid_times CHECK (
    ends_at > starts_at AND occupied_until >= ends_at
  ),
  CONSTRAINT appointments_valid_professional_service
    FOREIGN KEY (professional_id, service_id)
    REFERENCES public.professional_services(professional_id, service_id)
    ON DELETE RESTRICT,
  CONSTRAINT appointments_no_overlapping_active_slot
    EXCLUDE USING gist (
      professional_id WITH =,
      occupied_range WITH &&
    )
    WHERE (status IN ('PENDING', 'CONFIRMED', 'COMPLETED'))
);

CREATE INDEX idx_appointments_pro_starts
  ON public.appointments (professional_id, starts_at)
  WHERE status IN ('PENDING', 'CONFIRMED', 'COMPLETED');

CREATE INDEX idx_appointments_customer
  ON public.appointments (customer_id, starts_at DESC);

CREATE INDEX idx_appointments_status_starts
  ON public.appointments (status, starts_at);

CREATE TRIGGER trg_appointments_updated_at
  BEFORE UPDATE ON public.appointments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ----------------------------------------------------------------------------
-- 10. Appointment Payments (Future deposits, full prepayments & refunds)
-- ----------------------------------------------------------------------------
CREATE TABLE public.appointment_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  appointment_id UUID NOT NULL REFERENCES public.appointments(id) ON DELETE CASCADE,
  payment_type public.payment_type NOT NULL,
  status public.payment_status NOT NULL DEFAULT 'UNPAID',
  amount NUMERIC(10, 2) NOT NULL CHECK (amount > 0),
  currency CHAR(3) NOT NULL DEFAULT 'EUR' CHECK (currency ~ '^[A-Z]{3}$'),
  provider TEXT,
  provider_payment_id TEXT,
  provider_checkout_id TEXT,
  refunded_amount NUMERIC(10, 2) NOT NULL DEFAULT 0
    CHECK (refunded_amount >= 0 AND refunded_amount <= amount),
  refund_reference TEXT,
  paid_at TIMESTAMPTZ,
  refunded_at TIMESTAMPTZ,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_appointment_payments_appointment
  ON public.appointment_payments (appointment_id, created_at DESC);

CREATE UNIQUE INDEX uq_appointment_payments_provider_ref
  ON public.appointment_payments (provider, provider_payment_id)
  WHERE provider IS NOT NULL AND provider_payment_id IS NOT NULL;

CREATE TRIGGER trg_appointment_payments_updated_at
  BEFORE UPDATE ON public.appointment_payments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
