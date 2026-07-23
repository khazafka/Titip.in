# Migrations through Phase 3

These timestamped migrations use the current Supabase CLI workflow and have
passed a clean local `db reset` plus `db lint --local`.

| File | Responsibility | Local status | Remote status |
|---|---|---|---|
| `20260723131000_extensions_and_status_enums.sql` | `pgcrypto` and four approved enums | Applied/verified | Not applied |
| `20260723131100_core_schema.sql` | Seven core tables, checks, FKs, and indexes | Applied/verified | Not applied |
| `20260723131200_profile_and_updated_at_triggers.sql` | Secure profile creation and timestamp triggers | Applied/verified | Not applied |
| `20260723131300_initial_rls_policies.sql` | Explicit grants, all-table RLS, owner/involved-user reads | Applied/verified | Not applied |
| `20260723144500_phase3_core_workflow.sql` | Active/participant reads and five atomic authenticated workflow functions | Applied/verified | Not applied |

The Phase 3 migration does not grant direct client mutations on workflow
tables. It derives identity from `auth.uid()`, validates ownership, status, and
deadline inside atomic functions, and keeps payment snapshots immutable.

Do not add reminders, Storage bucket/object policies, payment-proof mutation,
export, or AI to this Phase 3 set. Each later migration must remain timestamped,
reviewed, and locally tested before any remote application.
