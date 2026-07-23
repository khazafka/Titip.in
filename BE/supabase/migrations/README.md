# Migration roadmap

No database migration has been implemented or applied in Phase 1.

Migrations will be created in this order:

| Sequence | File | Responsibility | Current status |
|---:|---|---|---|
| 001 | `001_extensions_and_enums.sql` | Required extensions and status enums | Not Started |
| 002 | `002_profiles_and_accounts.sql` | Profiles, reusable payment accounts, and profile trigger | Not Started |
| 003 | `003_sessions_and_participants.sql` | Titip sessions and participant access records | Not Started |
| 004 | `004_orders_and_items.sql` | Requester order containers and item records | Not Started |
| 005 | `005_payment_proofs.sql` | Private proof metadata and active-proof constraints | Not Started |
| 006 | `006_reminders.sql` | In-app reminders and deduplication state | Not Started |
| 007 | `007_indexes_and_constraints.sql` | Cross-table constraints, indexes, and financial invariants | Not Started |
| 008 | `008_rls_policies.sql` | Full-table Row-Level Security policies | Not Started |
| 009 | `009_storage_policies.sql` | Private `payment-proofs` bucket and object policies | Not Started |

Each migration must be reviewed and tested locally before any remote
application. Remote application status belongs in the root `README.md`.
