# Row-Level Security matrix

RLS is enabled on every Phase 2 application table. Anonymous users have no
application-table grants. The policies below are intentionally limited to
Phase 2 reads and owner profile/account operations.

| Resource | Owner/requester | Session buyer | Other authenticated users | Phase 2 status |
|---|---|---|---|---|
| Profiles | Read own; update `display_name` only | No shared read yet | No access | Applied |
| Payment accounts | Owner CRUD; ownership column cannot be updated | No access unless owner | No access | Applied |
| Titip sessions | Buyer reads owned sessions | Buyer reads owned sessions | No access | Read-only applied |
| Session participants | User reads own rows | Buyer reads rows in owned sessions | No access | Read-only applied |
| Orders | Requester reads own order | Buyer reads orders in owned sessions | No access | Read-only applied |
| Order items | Requester reads items in own order | Buyer reads items in owned sessions | No access | Read-only applied and role-tested |
| Payment proofs | Uploader/requester reads involved record | Buyer reads records in owned sessions | No access | Read-only applied |
| Reminders | — | — | — | Deferred; no table or policy |

There are no authenticated insert/update/delete grants or policies on sessions,
participants, orders, items, or proofs. Phase 3 must add state-aware policies
alongside the actual workflow; permissive placeholders are prohibited.
