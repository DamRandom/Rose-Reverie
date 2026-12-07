# Rosé Reverie — Supabase Database & Booking Architecture

This directory contains the version-controlled PostgreSQL migrations and repeatable verification suite for Phase 3.1.

## Migration Order

Apply migrations strictly in order:

1. [`migrations/202612070001_initial_booking_schema.sql`](./migrations/202612070001_initial_booking_schema.sql) — Extensions (`pgcrypto`, `btree_gist`), enums, core tables, foreign keys, indexes, and GiST exclusion constraints.
2. [`migrations/202612070002_availability_and_booking_functions.sql`](./migrations/202612070002_availability_and_booking_functions.sql) — Server-side timezone-aware availability calculator (`get_available_slots`) and atomic booking transaction (`create_booking_atomic`).
3. [`migrations/202612070003_rls_and_security.sql`](./migrations/202612070003_rls_and_security.sql) — Row Level Security policies across all 10 tables, `public_salon_profile` view, admin helper functions, and RPC execute restrictions.

## Manual Execution Instructions

### Option A: Supabase Dashboard SQL Editor
1. Open your Supabase project → **SQL Editor**.
2. Paste and run each migration file in exact numerical order (`0001` → `0002` → `0003`).
3. To verify all constraints, availability logic, concurrency protection, and RLS policies without leaving test records behind, paste and run [`tests/verify_booking_architecture.sql`](./tests/verify_booking_architecture.sql) (wrapped in `BEGIN; ... ROLLBACK;`).

### Option B: Supabase CLI
```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

## Initial Admin Bootstrap (Manual Step After Migrations)

1. Create an administrator account in **Supabase Auth → Users**.
2. Insert the user's UUID into `public.admin_users` via the SQL Editor:
```sql
INSERT INTO public.admin_users (user_id, role, full_name, is_active)
VALUES ('<auth-user-uuid>', 'OWNER', '<Admin Full Name>', TRUE);
```
3. Initialize the singleton `public.salon_settings` row with your salon's timezone, currency, and booking rules.

## Security Notes

- Never expose `SUPABASE_SERVICE_ROLE_KEY` in client components or `NEXT_PUBLIC_*` environment variables.
- Public availability queries and guest bookings must execute through server-side Next.js Route Handlers (implemented in Phase 3.2) calling `get_available_slots` and `create_booking_atomic` with `service_role` after input validation and rate limiting.
