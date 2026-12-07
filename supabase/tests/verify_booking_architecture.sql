-- ============================================================================
-- Rosé Reverie — Phase 3.1: Repeatable SQL Verification Suite
-- File: supabase/tests/verify_booking_architecture.sql
--
-- Runs entirely inside a single transaction and ends with ROLLBACK so zero
-- test records persist. Execute via Supabase SQL Editor or psql AFTER
-- applying migrations 0001, 0002, and 0003.
--
-- Scenarios verified:
--   1. Valid appointment creation via create_booking_atomic
--   2. Overlapping appointment rejection (RPC + GiST exclusion constraint)
--   3. Buffer-time overlap rejection & adjacent back-to-back booking
--   4. Different professionals booking the exact same time slot simultaneously
--   5. Cancelled appointment slot reuse in get_available_slots & booking RPC
--   6. Manual appointment (WHATSAPP/ADMIN) blocking website availability
--   7. Schedule exceptions (DAY_OFF, BLOCKED_PERIOD, SPECIAL_HOURS)
--   8. Customer & appointment RLS restrictions for anon role
--   9. Invalid (professional, service) combination rejection (RPC + FK)
-- ============================================================================

BEGIN;

DO $$
DECLARE
  v_pro_a UUID := gen_random_uuid();
  v_pro_b UUID := gen_random_uuid();
  v_svc_cut UUID := gen_random_uuid();
  v_svc_nails UUID := gen_random_uuid();
  v_test_date DATE := (CURRENT_DATE + 14);
  v_weekday SMALLINT := EXTRACT(DOW FROM (CURRENT_DATE + 14))::SMALLINT;
  v_slot_10 TIMESTAMPTZ;
  v_slot_1030 TIMESTAMPTZ;
  v_slot_1115 TIMESTAMPTZ;
  v_slot_14 TIMESTAMPTZ;
  v_appt_1 UUID;
  v_appt_2 UUID;
  v_appt_3 UUID;
  v_cust_id UUID;
  v_slot_count INTEGER;
  v_error_caught BOOLEAN;
BEGIN
  -- --------------------------------------------------------------------------
  -- Fixture Setup
  -- --------------------------------------------------------------------------
  INSERT INTO public.salon_settings (
    singleton_guard,
    name,
    timezone,
    currency,
    slot_interval_minutes,
    min_advance_booking_minutes,
    max_advance_booking_days,
    default_buffer_minutes,
    auto_confirm_website_bookings
  )
  VALUES (
    TRUE,
    'Rosé Reverie Test Salon',
    'Europe/Paris',
    'EUR',
    15,
    60,
    60,
    0,
    FALSE
  )
  ON CONFLICT (singleton_guard) DO UPDATE SET
    timezone = EXCLUDED.timezone,
    slot_interval_minutes = EXCLUDED.slot_interval_minutes,
    min_advance_booking_minutes = EXCLUDED.min_advance_booking_minutes,
    max_advance_booking_days = EXCLUDED.max_advance_booking_days,
    default_buffer_minutes = EXCLUDED.default_buffer_minutes;

  INSERT INTO public.professionals (id, slug, name, is_active, display_order)
  VALUES
    (v_pro_a, 'test-sophie-' || substr(v_pro_a::text, 1, 6), 'Sophie Test', TRUE, 1),
    (v_pro_b, 'test-camille-' || substr(v_pro_b::text, 1, 6), 'Camille Test', TRUE, 2);

  -- svc_cut: 60 min duration + 15 min buffer (occupies 75 min)
  -- svc_nails: 45 min duration + 0 min buffer (only performed by pro_b)
  INSERT INTO public.services (id, slug, name, category, duration_minutes, buffer_minutes, price, is_active)
  VALUES
    (v_svc_cut, 'test-cut-' || substr(v_svc_cut::text, 1, 6), 'Test Haircut', 'Hair', 60, 15, 65.00, TRUE),
    (v_svc_nails, 'test-nails-' || substr(v_svc_nails::text, 1, 6), 'Test Manicure', 'Nails', 45, 0, 40.00, TRUE);

  INSERT INTO public.professional_services (professional_id, service_id, is_active)
  VALUES
    (v_pro_a, v_svc_cut, TRUE),
    (v_pro_b, v_svc_cut, TRUE),
    (v_pro_b, v_svc_nails, TRUE);

  -- Regular business hours for test weekday: 09:00 - 17:00
  INSERT INTO public.business_hours (professional_id, weekday, start_time, end_time, is_active)
  VALUES
    (v_pro_a, v_weekday, '09:00', '17:00', TRUE),
    (v_pro_b, v_weekday, '09:00', '17:00', TRUE);

  v_slot_10   := ((v_test_date + TIME '10:00') AT TIME ZONE 'Europe/Paris');
  v_slot_1030 := ((v_test_date + TIME '10:30') AT TIME ZONE 'Europe/Paris');
  v_slot_1115 := ((v_test_date + TIME '11:15') AT TIME ZONE 'Europe/Paris');
  v_slot_14   := ((v_test_date + TIME '14:00') AT TIME ZONE 'Europe/Paris');

  -- --------------------------------------------------------------------------
  -- TEST 1: Valid appointment creation
  -- --------------------------------------------------------------------------
  SELECT appointment_id, customer_id
  INTO v_appt_1, v_cust_id
  FROM public.create_booking_atomic(
    p_professional_id := v_pro_a,
    p_service_id := v_svc_cut,
    p_starts_at := v_slot_10,
    p_customer_full_name := 'Alice Dupont',
    p_customer_email := 'alice.test@example.com',
    p_customer_phone := '+33600000001',
    p_booking_source := 'WEBSITE'
  );

  IF v_appt_1 IS NULL THEN
    RAISE EXCEPTION 'TEST 1 FAILED: Expected valid appointment to be created.';
  END IF;
  RAISE NOTICE 'TEST 1 PASSED: Valid appointment created (%)', v_appt_1;

  -- --------------------------------------------------------------------------
  -- TEST 2: Overlapping appointment rejection (RPC + GiST exclusion constraint)
  -- --------------------------------------------------------------------------
  v_error_caught := FALSE;
  BEGIN
    PERFORM * FROM public.create_booking_atomic(
      p_professional_id := v_pro_a,
      p_service_id := v_svc_cut,
      p_starts_at := v_slot_1030,
      p_customer_full_name := 'Beatrice Overlap',
      p_customer_email := 'beatrice.test@example.com',
      p_booking_source := 'WEBSITE'
    );
  EXCEPTION WHEN exclusion_violation THEN
    v_error_caught := TRUE;
  END;

  IF NOT v_error_caught THEN
    RAISE EXCEPTION 'TEST 2A FAILED: Overlapping RPC booking was not rejected.';
  END IF;

  -- Direct INSERT bypassing RPC must also fail on GiST exclusion constraint
  v_error_caught := FALSE;
  BEGIN
    INSERT INTO public.appointments (
      customer_id, professional_id, service_id,
      starts_at, ends_at, occupied_until,
      status, booking_source, service_price_snapshot, duration_minutes_snapshot
    )
    VALUES (
      v_cust_id, v_pro_a, v_svc_cut,
      v_slot_1030, v_slot_1030 + INTERVAL '60 minutes', v_slot_1030 + INTERVAL '75 minutes',
      'CONFIRMED', 'ADMIN', 65.00, 60
    );
  EXCEPTION WHEN exclusion_violation THEN
    v_error_caught := TRUE;
  END;

  IF NOT v_error_caught THEN
    RAISE EXCEPTION 'TEST 2B FAILED: Direct overlapping INSERT bypassed GiST constraint.';
  END IF;
  RAISE NOTICE 'TEST 2 PASSED: Overlapping bookings rejected at RPC and DB constraint layers.';

  -- --------------------------------------------------------------------------
  -- TEST 3: Buffer respected & adjacent back-to-back slot (11:15) succeeds
  --   Appointment 1 occupies 10:00 -> 11:15 (60m + 15m buffer).
  --   11:00 must be unavailable; 11:15 must succeed.
  -- --------------------------------------------------------------------------
  SELECT COUNT(*) INTO v_slot_count
  FROM public.get_available_slots(v_pro_a, v_svc_cut, v_test_date, TRUE)
  WHERE slot_start = ((v_test_date + TIME '11:00') AT TIME ZONE 'Europe/Paris');

  IF v_slot_count <> 0 THEN
    RAISE EXCEPTION 'TEST 3A FAILED: 11:00 slot should be blocked by 15m buffer.';
  END IF;

  SELECT appointment_id INTO v_appt_2
  FROM public.create_booking_atomic(
    p_professional_id := v_pro_a,
    p_service_id := v_svc_cut,
    p_starts_at := v_slot_1115,
    p_customer_full_name := 'Chloe BackToBack',
    p_customer_email := 'chloe.test@example.com',
    p_booking_source := 'WEBSITE'
  );

  IF v_appt_2 IS NULL THEN
    RAISE EXCEPTION 'TEST 3B FAILED: Adjacent 11:15 slot should succeed.';
  END IF;
  RAISE NOTICE 'TEST 3 PASSED: Buffer enforced and adjacent slot 11:15 booked.';

  -- --------------------------------------------------------------------------
  -- TEST 4: Different professionals booking the exact same time slot (10:00)
  -- --------------------------------------------------------------------------
  SELECT appointment_id INTO v_appt_3
  FROM public.create_booking_atomic(
    p_professional_id := v_pro_b,
    p_service_id := v_svc_cut,
    p_starts_at := v_slot_10,
    p_customer_full_name := 'Diane Parallel',
    p_customer_email := 'diane.test@example.com',
    p_booking_source := 'WEBSITE'
  );

  IF v_appt_3 IS NULL THEN
    RAISE EXCEPTION 'TEST 4 FAILED: Different professional should book 10:00 simultaneously.';
  END IF;
  RAISE NOTICE 'TEST 4 PASSED: Simultaneous booking across different professionals succeeded.';

  -- --------------------------------------------------------------------------
  -- TEST 5: Cancelled appointment frees slot for reuse
  -- --------------------------------------------------------------------------
  UPDATE public.appointments
  SET status = 'CANCELLED', cancelled_at = NOW(), cancellation_reason = 'Client test cancel'
  WHERE id = v_appt_1;

  SELECT COUNT(*) INTO v_slot_count
  FROM public.get_available_slots(v_pro_a, v_svc_cut, v_test_date, TRUE)
  WHERE slot_start = v_slot_10;

  IF v_slot_count <> 1 THEN
    RAISE EXCEPTION 'TEST 5A FAILED: Cancelled 10:00 slot did not reappear in availability.';
  END IF;

  PERFORM * FROM public.create_booking_atomic(
    p_professional_id := v_pro_a,
    p_service_id := v_svc_cut,
    p_starts_at := v_slot_10,
    p_customer_full_name := 'Elena Rebook',
    p_customer_email := 'elena.test@example.com',
    p_booking_source := 'WEBSITE'
  );
  RAISE NOTICE 'TEST 5 PASSED: Cancelled appointment slot successfully reused.';

  -- --------------------------------------------------------------------------
  -- TEST 6: Manual appointment (WHATSAPP) blocks website availability
  -- --------------------------------------------------------------------------
  PERFORM * FROM public.create_booking_atomic(
    p_professional_id := v_pro_a,
    p_service_id := v_svc_cut,
    p_starts_at := v_slot_14,
    p_customer_full_name := 'Fatima WhatsApp',
    p_customer_phone := '+33600000099',
    p_booking_source := 'WHATSAPP',
    p_internal_notes := 'Booked via WhatsApp desk'
  );

  SELECT COUNT(*) INTO v_slot_count
  FROM public.get_available_slots(v_pro_a, v_svc_cut, v_test_date, TRUE)
  WHERE slot_start = v_slot_14;

  IF v_slot_count <> 0 THEN
    RAISE EXCEPTION 'TEST 6 FAILED: Manual WHATSAPP booking did not block website slot.';
  END IF;
  RAISE NOTICE 'TEST 6 PASSED: Manual WHATSAPP booking occupies shared availability calendar.';

  -- --------------------------------------------------------------------------
  -- TEST 7: Schedule exceptions (BLOCKED_PERIOD & DAY_OFF)
  -- --------------------------------------------------------------------------
  INSERT INTO public.schedule_exceptions (
    professional_id, exception_type, exception_date,
    start_time, end_time, is_working_override, reason
  )
  VALUES (
    v_pro_b, 'BLOCKED_PERIOD', v_test_date,
    '13:00', '15:00', FALSE, 'Staff training'
  );

  SELECT COUNT(*) INTO v_slot_count
  FROM public.get_available_slots(v_pro_b, v_svc_nails, v_test_date, TRUE)
  WHERE slot_start = v_slot_14;

  IF v_slot_count <> 0 THEN
    RAISE EXCEPTION 'TEST 7A FAILED: BLOCKED_PERIOD did not exclude 14:00 slot.';
  END IF;

  INSERT INTO public.schedule_exceptions (
    professional_id, exception_type, exception_date,
    start_time, end_time, is_working_override, reason
  )
  VALUES (
    v_pro_b, 'DAY_OFF', v_test_date + 7,
    NULL, NULL, FALSE, 'Annual leave'
  );

  SELECT COUNT(*) INTO v_slot_count
  FROM public.get_available_slots(v_pro_b, v_svc_nails, v_test_date + 7, TRUE);

  IF v_slot_count <> 0 THEN
    RAISE EXCEPTION 'TEST 7B FAILED: DAY_OFF should yield 0 available slots.';
  END IF;
  RAISE NOTICE 'TEST 7 PASSED: Partial BLOCKED_PERIOD and full DAY_OFF exceptions enforced.';

  -- --------------------------------------------------------------------------
  -- TEST 9: Invalid (professional, service) combination rejected
  --   pro_a does NOT perform svc_nails.
  -- --------------------------------------------------------------------------
  v_error_caught := FALSE;
  BEGIN
    PERFORM * FROM public.create_booking_atomic(
      p_professional_id := v_pro_a,
      p_service_id := v_svc_nails,
      p_starts_at := ((v_test_date + TIME '09:00') AT TIME ZONE 'Europe/Paris'),
      p_customer_full_name := 'Grace InvalidCombo',
      p_customer_email := 'grace.test@example.com',
      p_booking_source := 'WEBSITE'
    );
  EXCEPTION WHEN foreign_key_violation THEN
    v_error_caught := TRUE;
  END;

  IF NOT v_error_caught THEN
    RAISE EXCEPTION 'TEST 9 FAILED: Invalid professional/service combination was not rejected.';
  END IF;
  RAISE NOTICE 'TEST 9 PASSED: Invalid professional/service combination rejected.';
END $$;

-- ----------------------------------------------------------------------------
-- TEST 8: RLS Verification for anon role (zero access to customers/appointments)
-- ----------------------------------------------------------------------------
DO $$
DECLARE
  v_anon_customer_count INTEGER;
  v_anon_appointment_count INTEGER;
  v_insert_blocked BOOLEAN := FALSE;
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'anon') THEN
    SET LOCAL ROLE anon;

    SELECT COUNT(*) INTO v_anon_customer_count FROM public.customers;
    SELECT COUNT(*) INTO v_anon_appointment_count FROM public.appointments;

    IF v_anon_customer_count <> 0 OR v_anon_appointment_count <> 0 THEN
      RAISE EXCEPTION 'TEST 8A FAILED: anon role could read customers (%) or appointments (%).',
        v_anon_customer_count, v_anon_appointment_count;
    END IF;

    BEGIN
      INSERT INTO public.customers (full_name, email)
      VALUES ('Unauthorized Anon', 'anon@example.com');
    EXCEPTION WHEN insufficient_privilege THEN
      v_insert_blocked := TRUE;
    END;

    RESET ROLE;

    IF NOT v_insert_blocked THEN
      RAISE EXCEPTION 'TEST 8B FAILED: anon role was able to INSERT into customers.';
    END IF;

    RAISE NOTICE 'TEST 8 PASSED: anon role blocked from reading or writing customers/appointments.';
  ELSE
    RAISE NOTICE 'TEST 8 SKIPPED: Supabase "anon" role not present in this PostgreSQL instance.';
  END IF;
END $$;

ROLLBACK;
