# Row-Level Security matrix

RLS is enabled on every application table. Anonymous users have no
application-table grants. Direct workflow table mutations remain denied;
Phase 4 mutations are limited to ten authenticated `SECURITY DEFINER`
core/payment functions with an empty `search_path`, explicit `auth.uid()`
checks, and role/state/deadline validation.

| Resource | Owner/requester | Session buyer | Other authenticated users | Phase 4 status |
|---|---|---|---|---|
| Profiles | Read own; update `display_name` only | Read display names needed for owned workflow rows | Read buyer display name for open/participating sessions only | Applied and role-tested |
| Payment accounts | Owner CRUD; ownership column cannot be updated | No access unless owner | No access | Applied |
| Titip sessions | Requester reads open or participating sessions | Buyer reads owned sessions | Read active/open sessions; no closed unrelated access | Applied and role-tested |
| Session participants | User reads own rows | Buyer reads rows in owned sessions | No unrelated access | Applied |
| Orders | Requester reads own order; mutates through owner/deadline RPCs | Buyer reads owned-session orders | No access | Applied and role-tested |
| Order items | Requester reads own items | Buyer reads and mutates through shopping RPC | No access | Applied and role-tested |
| Payment proofs | No direct table read; prepares/finalizes own order proof through RPC | No direct table read; receives safe summary and reviews corresponding-session proof through RPC | No access | Applied and role-tested |
| Storage objects (`payment-proofs`) | Inserts only a prepared own-order path; reads active own proof; deletes inactive own object | Reads active proof for owned session except self-review remains blocked at review RPC | No access | Applied and role-tested |
| Reminders | — | — | — | Not created |

The public core mutation surface remains:

- `create_titip_session`
- `upsert_titip_order`
- `cancel_titip_order`
- `transition_titip_session`
- `update_titip_item`

The public Phase 4 payment surface is:

- `prepare_payment_proof`
- `discard_payment_proof`
- `finalize_payment_proof`
- `review_payment_proof`
- `get_payment_proof_summary`

Only `authenticated` receives execute privileges. Storage helper functions are
used by policies and direct execution is revoked. General clients cannot select
`payment_proofs.storage_path`; proof URLs are created for 60 seconds only after
the safe summary RPC authorizes the requester or corresponding buyer.
Activation also binds Storage MIME/size metadata to the prepared row.
Total-affecting item changes are rejected while an order is `PROOF_SUBMITTED`
or `PAID`; a purchased item may still become delivered without changing price.
