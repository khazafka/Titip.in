# TitipTin Backend

This directory owns Supabase configuration, PostgreSQL migrations, Row-Level
Security policies, private Storage policies, database functions, seed data, and
backend operational documentation.

## Phase 3 status

Five timestamped migrations now create the approved database/auth foundation
and Phase 3 workflow authorization. A clean local reset, schema lint, trigger
tests, and JWT-authenticated RLS/workflow tests pass. No hosted project has been
linked or migrated.

The implementation contains exactly four status enums and seven application
tables: `profiles`, `payment_accounts`, `titip_sessions`,
`session_participants`, `orders`, `order_items`, and `payment_proofs`.
`reminders`, Storage buckets/policies, payment-proof mutation, export, AI, and
later-phase work are absent by the approved Phase 3 boundary.

## Migration order

1. `20260723131000_extensions_and_status_enums.sql`
2. `20260723131100_core_schema.sql`
3. `20260723131200_profile_and_updated_at_triggers.sql`
4. `20260723131300_initial_rls_policies.sql`
5. `20260723144500_phase3_core_workflow.sql`

The fifth migration adds RLS-safe shared reads plus five authenticated-only,
identity-safe workflow functions. It deliberately adds no direct authenticated
insert/update/delete grants to session, participant, order, item, or proof
tables. Proof mutation remains unavailable.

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

Private Storage is a later explicitly approved phase. Do not create the
`payment-proofs` bucket or its object policies as part of this migration set.
No remote project is linked in Phase 3.
