-- ============================================================================
-- Rosé Reverie — Phase 3.1: Row Level Security (RLS) & Access Controls
-- Migration: 202612070003_rls_and_security.sql
--
-- Security model:
--   - RLS enabled on ALL operational tables.
--   - Public visitors (anon) have read-only access to active catalog metadata
--     (professionals, services, professional_services, business_hours) and a
--     curated public_salon_profile view.
--   - Public visitors CANNOT read customers, appointments, internal_notes,
--     schedule_exceptions, payments, or admin_users, and CANNOT directly write
--     to any table.
--   - Availability checks and guest bookings execute strictly through
--     controlled server-side endpoints (Next.js Route Handlers using
--     service_role) invoking get_available_slots / create_booking_atomic.
--   - Authenticated salon admins (present & active in public.admin_users)
--     have authorized management policies.
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Helper Authorization Functions
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_salon_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users au
    WHERE au.user_id = auth.uid()
      AND au.is_active = TRUE
  );
$$;

CREATE OR REPLACE FUNCTION public.is_salon_owner()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users au
    WHERE au.user_id = auth.uid()
      AND au.is_active = TRUE
      AND au.role = 'OWNER'
  );
$$;

-- ----------------------------------------------------------------------------
-- Public Safe View for Salon Profile (omits internal operational fields)
-- ----------------------------------------------------------------------------
CREATE OR REPLACE VIEW public.public_salon_profile AS
SELECT
  id,
  name,
  description,
  email,
  phone,
  whatsapp_number,
  address_line,
  city,
  country,
  timezone,
  currency,
  slot_interval_minutes,
  min_advance_booking_minutes,
  max_advance_booking_days,
  cancellation_policy,
  cancellation_window_hours,
  deposits_enabled
FROM public.salon_settings
WHERE singleton_guard = TRUE;

GRANT SELECT ON public.public_salon_profile TO anon, authenticated;

-- ----------------------------------------------------------------------------
-- Enable RLS on ALL tables
-- ----------------------------------------------------------------------------
ALTER TABLE public.salon_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.professionals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.professional_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.business_hours ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedule_exceptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointment_payments ENABLE ROW LEVEL SECURITY;

-- ----------------------------------------------------------------------------
-- Policies: salon_settings (Admin only directly; public uses view)
-- ----------------------------------------------------------------------------
CREATE POLICY "Admins can manage salon settings"
  ON public.salon_settings
  FOR ALL
  TO authenticated
  USING (public.is_salon_admin())
  WITH CHECK (public.is_salon_admin());

-- ----------------------------------------------------------------------------
-- Policies: admin_users (Self-read for active admin; OWNER manages roster)
-- ----------------------------------------------------------------------------
CREATE POLICY "Admins can view own admin record"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR public.is_salon_owner());

CREATE POLICY "Owners can manage admin users"
  ON public.admin_users
  FOR ALL
  TO authenticated
  USING (public.is_salon_owner())
  WITH CHECK (public.is_salon_owner());

-- ----------------------------------------------------------------------------
-- Policies: professionals (Public read active; Admin full manage)
-- ----------------------------------------------------------------------------
CREATE POLICY "Public can view active professionals"
  ON public.professionals
  FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE);

CREATE POLICY "Admins can manage professionals"
  ON public.professionals
  FOR ALL
  TO authenticated
  USING (public.is_salon_admin())
  WITH CHECK (public.is_salon_admin());

-- ----------------------------------------------------------------------------
-- Policies: services (Public read active; Admin full manage)
-- ----------------------------------------------------------------------------
CREATE POLICY "Public can view active services"
  ON public.services
  FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE);

CREATE POLICY "Admins can manage services"
  ON public.services
  FOR ALL
  TO authenticated
  USING (public.is_salon_admin())
  WITH CHECK (public.is_salon_admin());

-- ----------------------------------------------------------------------------
-- Policies: professional_services (Public read active; Admin full manage)
-- ----------------------------------------------------------------------------
CREATE POLICY "Public can view active professional services"
  ON public.professional_services
  FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE);

CREATE POLICY "Admins can manage professional services"
  ON public.professional_services
  FOR ALL
  TO authenticated
  USING (public.is_salon_admin())
  WITH CHECK (public.is_salon_admin());

-- ----------------------------------------------------------------------------
-- Policies: business_hours (Public read active; Admin full manage)
-- ----------------------------------------------------------------------------
CREATE POLICY "Public can view active business hours"
  ON public.business_hours
  FOR SELECT
  TO anon, authenticated
  USING (is_active = TRUE);

CREATE POLICY "Admins can manage business hours"
  ON public.business_hours
  FOR ALL
  TO authenticated
  USING (public.is_salon_admin())
  WITH CHECK (public.is_salon_admin());

-- ----------------------------------------------------------------------------
-- Policies: schedule_exceptions (Admin only; public reads slots via server RPC)
-- ----------------------------------------------------------------------------
CREATE POLICY "Admins can manage schedule exceptions"
  ON public.schedule_exceptions
  FOR ALL
  TO authenticated
  USING (public.is_salon_admin())
  WITH CHECK (public.is_salon_admin());

-- ----------------------------------------------------------------------------
-- Policies: customers (Strictly Admin only — zero direct public access)
-- ----------------------------------------------------------------------------
CREATE POLICY "Admins can manage customers"
  ON public.customers
  FOR ALL
  TO authenticated
  USING (public.is_salon_admin())
  WITH CHECK (public.is_salon_admin());

-- ----------------------------------------------------------------------------
-- Policies: appointments (Strictly Admin only — zero direct public access)
-- ----------------------------------------------------------------------------
CREATE POLICY "Admins can manage appointments"
  ON public.appointments
  FOR ALL
  TO authenticated
  USING (public.is_salon_admin())
  WITH CHECK (public.is_salon_admin());

-- ----------------------------------------------------------------------------
-- Policies: appointment_payments (Strictly Admin only)
-- ----------------------------------------------------------------------------
CREATE POLICY "Admins can manage appointment payments"
  ON public.appointment_payments
  FOR ALL
  TO authenticated
  USING (public.is_salon_admin())
  WITH CHECK (public.is_salon_admin());

-- ----------------------------------------------------------------------------
-- Restrict RPC Function Execution
--   Public visitors must go through controlled server-side endpoints
--   (service_role) so validation, rate limiting, and anti-abuse run before DB.
-- ----------------------------------------------------------------------------
REVOKE ALL ON FUNCTION public.get_available_slots(UUID, UUID, DATE, BOOLEAN) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_available_slots(UUID, UUID, DATE, BOOLEAN) TO service_role;

REVOKE ALL ON FUNCTION public.create_booking_atomic(
  UUID, UUID, TIMESTAMPTZ, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT,
  public.booking_source, public.appointment_status, UUID
) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_booking_atomic(
  UUID, UUID, TIMESTAMPTZ, TEXT, TEXT, TEXT, TEXT, TEXT, TEXT,
  public.booking_source, public.appointment_status, UUID
) TO service_role;
