# TitipTin Backend

This directory owns Supabase configuration, PostgreSQL migrations, Row-Level
Security policies, private Storage policies, database functions, seed data, and
backend operational documentation.

## Phase 4 status

Seven timestamped migrations now create the approved database/auth foundation,
core workflow authorization, and private payment-proof workflow. A clean local
reset, schema lint, trigger tests, and JWT-authenticated RLS/Storage/payment
tests pass locally. No hosted project has been linked or migrated.

The implementation contains exactly four status enums and seven application
tables: `profiles`, `payment_accounts`, `titip_sessions`,
`session_participants`, `orders`, `order_items`, and `payment_proofs`.
`reminders`, complete history/search, export, AI, and later-phase work remain
absent by the approved Phase 4 boundary.

## Migration order

1. `20260723131000_extensions_and_status_enums.sql`
2. `20260723131100_core_schema.sql`
3. `20260723131200_profile_and_updated_at_triggers.sql`
4. `20260723131300_initial_rls_policies.sql`
5. `20260723144500_phase3_core_workflow.sql`
6. `20260723160000_phase4_payment_workflow.sql`
7. `20260723170000_phase4_payment_hardening.sql`

The sixth migration creates the private `payment-proofs` bucket, three object
policies, and five authenticated-only payment functions. It revokes direct
authenticated proof metadata reads, generates object paths server-side, and
controls submission/replacement/review through identity-safe RPCs.

The seventh migration binds active proof rows to stored MIME/size metadata and
prevents item changes from altering amounts under review or already paid while
still permitting unchanged-price delivery.

## Local Supabase

Prerequisites:

- Supabase CLI
- Docker-compatible local container runtime

From the repository root:

```bash
npx supabase@latest --workdir BE start
npx supabase@latest --workdir BE db reset
npx supabase@latest --workdir BE db lint --local
npx supabase@latest --workdir BE status
```

Local startup does not apply anything to a hosted Supabase project.

## Remote deployment

1. Copy `.env.example` to an untracked environment file or configure variables
   in the shell.
2. Link the intended project explicitly.
3. Review every migration and RLS policy.
4. Apply migrations.
5. Verify table RLS with owner, involved-user, unrelated-user, and anonymous
   roles.
6. Generate frontend database types.

Verify the private bucket remains non-public, its object limits/policies are
effective, and signed URLs expire before deploying. No remote project is linked
in Phase 4.
