-- ============================================================================
-- Rosé Reverie — Phase 3.1: Server-Side Availability & Atomic Booking Functions
-- Migration: 202612070002_availability_and_booking_functions.sql
--
-- Provides:
--   1. public.get_available_slots(p_professional_id, p_service_id, p_date)
--      Timezone-aware slot generator respecting business hours, service
--      duration + buffer, schedule exceptions, advance booking windows, and
--      active (non-cancelled) appointments.
--   2. public.create_booking_atomic(...)
--      Atomic transaction with per-professional advisory lock + full schedule
--      validation + GiST exclusion constraint backing to guarantee zero
--      overlapping bookings under concurrency.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_available_slots(
  p_professional_id UUID,
  p_service_id UUID,
  p_date DATE,
  p_enforce_advance_window BOOLEAN DEFAULT TRUE
)
RETURNS TABLE (
  slot_start TIMESTAMPTZ,
  slot_end TIMESTAMPTZ,
  occupied_until TIMESTAMPTZ,
  local_start TIME,
  local_end TIME
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_settings public.salon_settings%ROWTYPE;
  v_duration_minutes INTEGER;
  v_buffer_minutes INTEGER;
  v_total_minutes INTEGER;
  v_weekday SMALLINT;
  v_now TIMESTAMPTZ := NOW();
  v_min_start TIMESTAMPTZ;
  v_max_date DATE;
  v_has_full_day_closure BOOLEAN := FALSE;
  v_has_special_hours BOOLEAN := FALSE;
BEGIN
  -- 1. Load salon configuration
  SELECT * INTO v_settings
  FROM public.salon_settings
  WHERE singleton_guard = TRUE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Salon configuration is not initialized.'
      USING ERRCODE = 'P0002';
  END IF;

  -- Enforce advance booking horizon for public requests
  IF p_enforce_advance_window THEN
    v_min_start := v_now + make_interval(mins => v_settings.min_advance_booking_minutes);
    v_max_date := (v_now AT TIME ZONE v_settings.timezone)::DATE
      + v_settings.max_advance_booking_days;

    IF p_date < (v_now AT TIME ZONE v_settings.timezone)::DATE OR p_date > v_max_date THEN
      RETURN;
    END IF;
  ELSE
    v_min_start := '-infinity'::TIMESTAMPTZ;
  END IF;

  -- 2. Validate active professional, active service, and capability mapping
  SELECT
    COALESCE(ps.custom_duration_minutes, s.duration_minutes),
    GREATEST(
      COALESCE(ps.custom_buffer_minutes, s.buffer_minutes),
      v_settings.default_buffer_minutes
    )
  INTO v_duration_minutes, v_buffer_minutes
  FROM public.professional_services ps
  JOIN public.professionals p ON p.id = ps.professional_id
  JOIN public.services s ON s.id = ps.service_id
  WHERE ps.professional_id = p_professional_id
    AND ps.service_id = p_service_id
    AND ps.is_active = TRUE
    AND p.is_active = TRUE
    AND s.is_active = TRUE;

  IF NOT FOUND THEN
    RETURN;
  END IF;

  v_total_minutes := v_duration_minutes + v_buffer_minutes;
  v_weekday := EXTRACT(DOW FROM p_date)::SMALLINT;

  -- 3. Check full-day closures (salon-wide or professional-specific)
  SELECT EXISTS (
    SELECT 1
    FROM public.schedule_exceptions se
    WHERE se.exception_date = p_date
      AND (se.professional_id IS NULL OR se.professional_id = p_professional_id)
      AND se.is_working_override = FALSE
      AND se.start_time IS NULL
      AND se.end_time IS NULL
  ) INTO v_has_full_day_closure;

  IF v_has_full_day_closure THEN
    RETURN;
  END IF;

  -- 4. Check whether SPECIAL_HOURS override regular business hours for p_date
  SELECT EXISTS (
    SELECT 1
    FROM public.schedule_exceptions se
    WHERE se.exception_date = p_date
      AND (se.professional_id = p_professional_id OR se.professional_id IS NULL)
      AND se.is_working_override = TRUE
  ) INTO v_has_special_hours;

  -- 5. Build working windows, generate stepped candidate slots, and filter conflicts
  RETURN QUERY
  WITH working_windows AS (
    -- Special working hours take precedence (professional-specific overrides salon-wide)
    SELECT
      ((p_date + se.start_time) AT TIME ZONE v_settings.timezone) AS win_start,
      ((p_date + se.end_time) AT TIME ZONE v_settings.timezone) AS win_end
    FROM public.schedule_exceptions se
    WHERE v_has_special_hours = TRUE
      AND se.exception_date = p_date
      AND se.is_working_override = TRUE
      AND (
        se.professional_id = p_professional_id
        OR (
          se.professional_id IS NULL
          AND NOT EXISTS (
            SELECT 1
            FROM public.schedule_exceptions se_pro
            WHERE se_pro.exception_date = p_date
              AND se_pro.professional_id = p_professional_id
              AND se_pro.is_working_override = TRUE
          )
        )
      )

    UNION ALL

    -- Regular weekly business hours when no special hours exist
    SELECT
      ((p_date + bh.start_time) AT TIME ZONE v_settings.timezone) AS win_start,
      ((p_date + bh.end_time) AT TIME ZONE v_settings.timezone) AS win_end
    FROM public.business_hours bh
    WHERE v_has_special_hours = FALSE
      AND bh.professional_id = p_professional_id
      AND bh.weekday = v_weekday
      AND bh.is_active = TRUE
  ),
  blocked_ranges AS (
    -- Partial-day blocked periods (salon-wide or professional-specific)
    SELECT
      tstzrange(
        ((p_date + se.start_time) AT TIME ZONE v_settings.timezone),
        ((p_date + se.end_time) AT TIME ZONE v_settings.timezone),
        '[)'
      ) AS rng
    FROM public.schedule_exceptions se
    WHERE se.exception_date = p_date
      AND (se.professional_id IS NULL OR se.professional_id = p_professional_id)
      AND se.is_working_override = FALSE
      AND se.start_time IS NOT NULL
      AND se.end_time IS NOT NULL
  ),
  candidate_slots AS (
    SELECT
      gs AS c_start,
      gs + make_interval(mins => v_duration_minutes) AS c_end,
      gs + make_interval(mins => v_total_minutes) AS c_occupied_until
    FROM working_windows ww,
    LATERAL generate_series(
      ww.win_start,
      ww.win_end - make_interval(mins => v_total_minutes),
      make_interval(mins => v_settings.slot_interval_minutes)
    ) AS gs
    WHERE ww.win_end >= ww.win_start + make_interval(mins => v_total_minutes)
  )
  SELECT
    cs.c_start AS slot_start,
    cs.c_end AS slot_end,
    cs.c_occupied_until AS occupied_until,
    (cs.c_start AT TIME ZONE v_settings.timezone)::TIME AS local_start,
    (cs.c_end AT TIME ZONE v_settings.timezone)::TIME AS local_end
  FROM candidate_slots cs
  WHERE cs.c_start >= v_min_start
    -- Exclude partial-day blocked exceptions
    AND NOT EXISTS (
      SELECT 1
      FROM blocked_ranges br
      WHERE br.rng && tstzrange(cs.c_start, cs.c_occupied_until, '[)')
    )
    -- Exclude active appointments for this professional (CANCELLED & NO_SHOW are free)
    AND NOT EXISTS (
      SELECT 1
      FROM public.appointments a
      WHERE a.professional_id = p_professional_id
        AND a.status IN ('PENDING', 'CONFIRMED', 'COMPLETED')
        AND a.occupied_range && tstzrange(cs.c_start, cs.c_occupied_until, '[)')
    )
  ORDER BY cs.c_start ASC;
END;
$$;

-- ----------------------------------------------------------------------------
-- Atomic Booking Creation Function
-- ----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.create_booking_atomic(
  p_professional_id UUID,
  p_service_id UUID,
  p_starts_at TIMESTAMPTZ,
  p_customer_full_name TEXT,
  p_customer_phone TEXT DEFAULT NULL,
  p_customer_email TEXT DEFAULT NULL,
  p_customer_locale TEXT DEFAULT 'fr',
  p_customer_notes TEXT DEFAULT NULL,
  p_internal_notes TEXT DEFAULT NULL,
  p_booking_source public.booking_source DEFAULT 'WEBSITE',
  p_status public.appointment_status DEFAULT NULL,
  p_created_by_user_id UUID DEFAULT NULL
)
RETURNS TABLE (
  appointment_id UUID,
  reference_code TEXT,
  customer_id UUID,
  status public.appointment_status,
  starts_at TIMESTAMPTZ,
  ends_at TIMESTAMPTZ,
  occupied_until TIMESTAMPTZ,
  service_price_snapshot NUMERIC(10, 2),
  currency_snapshot CHAR(3),
  deposit_required_amount NUMERIC(10, 2)
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_settings public.salon_settings%ROWTYPE;
  v_duration_minutes SMALLINT;
  v_buffer_minutes SMALLINT;
  v_price NUMERIC(10, 2);
  v_deposit_required BOOLEAN;
  v_service_deposit_amount NUMERIC(10, 2);
  v_computed_deposit NUMERIC(10, 2) := 0;
  v_payment_status public.payment_status := 'NOT_REQUIRED';
  v_ends_at TIMESTAMPTZ;
  v_occupied_until TIMESTAMPTZ;
  v_local_date DATE;
  v_is_website BOOLEAN := (p_booking_source = 'WEBSITE');
  v_slot_is_valid BOOLEAN := FALSE;
  v_effective_status public.appointment_status;
  v_customer_id UUID;
  v_normalized_email TEXT := NULLIF(lower(trim(COALESCE(p_customer_email, ''))), '');
  v_normalized_phone TEXT := NULLIF(trim(COALESCE(p_customer_phone, '')), '');
  v_created public.appointments%ROWTYPE;
BEGIN
  -- 1. Serialize concurrent booking attempts per professional inside this transaction
  PERFORM pg_advisory_xact_lock(hashtextextended(p_professional_id::TEXT, 0));

  -- 2. Load salon settings
  SELECT * INTO v_settings
  FROM public.salon_settings
  WHERE singleton_guard = TRUE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Salon configuration is not initialized.'
      USING ERRCODE = 'P0002';
  END IF;

  -- 3. Validate customer contact info
  IF char_length(trim(COALESCE(p_customer_full_name, ''))) < 2 THEN
    RAISE EXCEPTION 'Customer full name must be at least 2 characters.'
      USING ERRCODE = '22023';
  END IF;

  IF v_normalized_email IS NULL AND v_normalized_phone IS NULL THEN
    RAISE EXCEPTION 'At least a phone number or email address is required.'
      USING ERRCODE = '22023';
  END IF;

  -- 4. Validate active professional, active service, and capability mapping
  SELECT
    COALESCE(ps.custom_duration_minutes, s.duration_minutes),
    GREATEST(
      COALESCE(ps.custom_buffer_minutes, s.buffer_minutes),
      v_settings.default_buffer_minutes
    ),
    COALESCE(ps.custom_price, s.price),
    s.deposit_required,
    s.deposit_amount
  INTO
    v_duration_minutes,
    v_buffer_minutes,
    v_price,
    v_deposit_required,
    v_service_deposit_amount
  FROM public.professional_services ps
  JOIN public.professionals p ON p.id = ps.professional_id
  JOIN public.services s ON s.id = ps.service_id
  WHERE ps.professional_id = p_professional_id
    AND ps.service_id = p_service_id
    AND ps.is_active = TRUE
    AND p.is_active = TRUE
    AND s.is_active = TRUE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Selected professional cannot perform the requested service or is inactive.'
      USING ERRCODE = '23503';
  END IF;

  v_ends_at := p_starts_at + make_interval(mins => v_duration_minutes);
  v_occupied_until := v_ends_at + make_interval(mins => v_buffer_minutes);
  v_local_date := (p_starts_at AT TIME ZONE v_settings.timezone)::DATE;

  -- 5. Verify slot falls within valid server-calculated availability
  SELECT EXISTS (
    SELECT 1
    FROM public.get_available_slots(
      p_professional_id,
      p_service_id,
      v_local_date,
      v_is_website
    ) s
    WHERE s.slot_start = p_starts_at
  ) INTO v_slot_is_valid;

  IF NOT v_slot_is_valid THEN
    RAISE EXCEPTION 'Requested time slot is unavailable or outside working hours.'
      USING ERRCODE = '23P01';
  END IF;

  -- 6. Compute deposit snapshot (for future payment phase)
  IF v_settings.deposits_enabled OR v_deposit_required THEN
    IF v_service_deposit_amount IS NOT NULL THEN
      v_computed_deposit := LEAST(v_service_deposit_amount, v_price);
    ELSIF v_settings.default_deposit_type = 'PERCENTAGE' THEN
      v_computed_deposit := ROUND((v_price * v_settings.default_deposit_value) / 100.0, 2);
    ELSE
      v_computed_deposit := LEAST(v_settings.default_deposit_value, v_price);
    END IF;

    IF v_computed_deposit > 0 THEN
      v_payment_status := 'UNPAID';
    END IF;
  END IF;

  -- 7. Resolve initial appointment status
  IF p_status IS NOT NULL THEN
    v_effective_status := p_status;
  ELSIF v_is_website THEN
    v_effective_status := CASE
      WHEN v_settings.auto_confirm_website_bookings THEN 'CONFIRMED'::public.appointment_status
      ELSE 'PENDING'::public.appointment_status
    END;
  ELSE
    v_effective_status := 'CONFIRMED'::public.appointment_status;
  END IF;

  -- 8. Match existing customer by email (or phone) or create guest customer
  IF v_normalized_email IS NOT NULL THEN
    SELECT c.id INTO v_customer_id
    FROM public.customers c
    WHERE lower(trim(c.email)) = v_normalized_email
    LIMIT 1;
  END IF;

  IF v_customer_id IS NULL AND v_normalized_phone IS NOT NULL THEN
    SELECT c.id INTO v_customer_id
    FROM public.customers c
    WHERE c.phone = v_normalized_phone
    LIMIT 1;
  END IF;

  IF v_customer_id IS NULL THEN
    INSERT INTO public.customers (
      full_name,
      phone,
      email,
      preferred_locale
    )
    VALUES (
      trim(p_customer_full_name),
      v_normalized_phone,
      v_normalized_email,
      COALESCE(NULLIF(p_customer_locale, ''), 'fr')
    )
    RETURNING id INTO v_customer_id;
  ELSE
    UPDATE public.customers
    SET
      full_name = trim(p_customer_full_name),
      phone = COALESCE(v_normalized_phone, phone),
      email = COALESCE(v_normalized_email, email),
      preferred_locale = COALESCE(NULLIF(p_customer_locale, ''), preferred_locale)
    WHERE id = v_customer_id;
  END IF;

  -- 9. Insert appointment (also guarded by GiST exclusion constraint)
  INSERT INTO public.appointments (
    customer_id,
    professional_id,
    service_id,
    starts_at,
    ends_at,
    occupied_until,
    status,
    booking_source,
    service_price_snapshot,
    currency_snapshot,
    duration_minutes_snapshot,
    buffer_minutes_snapshot,
    deposit_required_amount,
    payment_status,
    customer_notes,
    internal_notes,
    created_by_user_id
  )
  VALUES (
    v_customer_id,
    p_professional_id,
    p_service_id,
    p_starts_at,
    v_ends_at,
    v_occupied_until,
    v_effective_status,
    p_booking_source,
    v_price,
    v_settings.currency,
    v_duration_minutes,
    v_buffer_minutes,
    v_computed_deposit,
    v_payment_status,
    NULLIF(trim(COALESCE(p_customer_notes, '')), ''),
    CASE WHEN v_is_website THEN NULL ELSE NULLIF(trim(COALESCE(p_internal_notes, '')), '') END,
    p_created_by_user_id
  )
  RETURNING * INTO v_created;

  RETURN QUERY
  SELECT
    v_created.id,
    v_created.reference_code,
    v_created.customer_id,
    v_created.status,
    v_created.starts_at,
    v_created.ends_at,
    v_created.occupied_until,
    v_created.service_price_snapshot,
    v_created.currency_snapshot,
    v_created.deposit_required_amount;
END;
$$;
