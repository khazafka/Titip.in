# TitipTin Backend

This directory owns Supabase configuration, PostgreSQL migrations, Row-Level
Security policies, private Storage policies, database functions, seed data, and
backend operational documentation.

## Phase 1 status

The local Supabase project structure and implementation roadmap exist. No
application tables, functions, RLS policies, Storage bucket, seed records, or
remote migrations have been created or applied.

The absence of SQL schema files is intentional: an empty migration with a
production-looking filename would create a false impression that the
corresponding security or data behavior exists.

## Planned migration order

1. `001_extensions_and_enums.sql`
2. `002_profiles_and_accounts.sql`
3. `003_sessions_and_participants.sql`
4. `004_orders_and_items.sql`
5. `005_payment_proofs.sql`
6. `006_reminders.sql`
7. `007_indexes_and_constraints.sql`
8. `008_rls_policies.sql`
9. `009_storage_policies.sql`

These files will be implemented and verified incrementally in later phases.

## Local Supabase

Prerequisites:

- Supabase CLI
- Docker-compatible local container runtime

From the repository root:

```bash
npx supabase@latest --workdir BE start
npx supabase@latest --workdir BE status
```

Local startup does not apply anything to a hosted Supabase project.

## Remote deployment

1. Copy `.env.example` to an untracked environment file or configure variables
   in the shell.
2. Link the intended project explicitly.
3. Review every migration and RLS policy.
4. Apply migrations.
5. verify table RLS and the private `payment-proofs` bucket.
6. Generate frontend database types.

No remote project is linked in Phase 1.
