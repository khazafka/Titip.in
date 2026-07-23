# Row-Level Security matrix

RLS is enabled on every application table. Anonymous users have no
application-table grants. Direct workflow table mutations remain denied;
Phase 3 mutations are limited to five authenticated `SECURITY DEFINER`
functions with an empty `search_path`, explicit `auth.uid()` checks, and
state/deadline validation.

| Resource | Owner/requester | Session buyer | Other authenticated users | Phase 3 status |
|---|---|---|---|---|
| Profiles | Read own; update `display_name` only | Read display names needed for owned workflow rows | Read buyer display name for open/participating sessions only | Applied and role-tested |
| Payment accounts | Owner CRUD; ownership column cannot be updated | No access unless owner | No access | Applied |
| Titip sessions | Requester reads open or participating sessions | Buyer reads owned sessions | Read active/open sessions; no closed unrelated access | Applied and role-tested |
| Session participants | User reads own rows | Buyer reads rows in owned sessions | No unrelated access | Applied |
| Orders | Requester reads own order; mutates through owner/deadline RPCs | Buyer reads owned-session orders | No access | Applied and role-tested |
| Order items | Requester reads own items | Buyer reads and mutates through shopping RPC | No access | Applied and role-tested |
| Payment proofs | Uploader/requester reads involved record | Buyer reads records in owned sessions | No access | Read-only; mutation deferred |
| Reminders | — | — | — | Not created |

The public Phase 3 mutation surface is:

- `create_titip_session`
- `upsert_titip_order`
- `cancel_titip_order`
- `transition_titip_session`
- `update_titip_item`

Only `authenticated` receives execute privileges. Helper functions used by RLS
cannot write workflow rows; the order-status refresh helper is not executable by
client roles.
