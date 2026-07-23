# Migrations through Phase 4

These timestamped migrations use the current Supabase CLI workflow and have
passed a clean local `db reset` plus `db lint --local`.

| File | Responsibility | Local status | Remote status |
|---|---|---|---|
| `20260723131000_extensions_and_status_enums.sql` | `pgcrypto` and four approved enums | Applied/verified | Not applied |
| `20260723131100_core_schema.sql` | Seven core tables, checks, FKs, and indexes | Applied/verified | Not applied |
| `20260723131200_profile_and_updated_at_triggers.sql` | Secure profile creation and timestamp triggers | Applied/verified | Not applied |
| `20260723131300_initial_rls_policies.sql` | Explicit grants, all-table RLS, owner/involved-user reads | Applied/verified | Not applied |
| `20260723144500_phase3_core_workflow.sql` | Active/participant reads and five atomic authenticated workflow functions | Applied/verified | Not applied |
| `20260723160000_phase4_payment_workflow.sql` | Private proof bucket/policies and five payment lifecycle RPCs | Applied/verified | Not applied |
| `20260723170000_phase4_payment_hardening.sql` | Stored-object metadata binding and paid-amount mutation lock | Applied/verified | Not applied |

The Phase 3 migration does not grant direct client mutations on workflow
tables. It derives identity from `auth.uid()`, validates ownership, status, and
deadline inside atomic functions, and keeps payment snapshots immutable.

The Phase 4 migration keeps proof metadata hidden from general authenticated
reads, creates a private Storage bucket and narrowly authorized object policies,
and validates payment submission/review inside atomic functions. Do not add
reminders, history search, export, or AI to this Phase 4 set. Each later
migration must remain timestamped, reviewed, and locally tested before any
remote application.

The Phase 4 hardening migration rejects prepared/stored MIME or size mismatches
at activation and prevents mutations that would change a submitted or confirmed
amount while permitting same-price delivery.
