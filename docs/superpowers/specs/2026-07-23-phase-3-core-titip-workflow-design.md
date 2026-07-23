# Phase 3 Core Titip Workflow Design

**Date:** 2026-07-23
**Status:** Approved for implementation
**Source of truth:** `TITIPTIN_PRD.md`, Phase 3 and its referenced P0 rules

## Scope

Phase 3 delivers the first complete authenticated titip workflow:

- create an `OPEN` session with immutable payment-account snapshot data,
- list active, unexpired `OPEN` sessions,
- show session detail to authorized users,
- submit, edit, and cancel one multi-item order per requester and session,
- reject order changes after the deadline even when the session still says
  `OPEN`,
- let only the buyer close, cancel, start shopping, and complete a session,
- let only the buyer mark items purchased, unavailable, or delivered,
- let only the buyer record non-negative integer final unit prices,
- derive final line totals and requester totals without storing redundant totals,
- expose loading, empty, validation, authorization, success, and responsive
  states for the core workflow,
- update the root and component READMEs with verified Phase 3 status.

This phase does not add payment-proof Storage, proof review, reminders, history
search, export, AI, or profile/payment-account management. The session form may
read an existing saved account and must always support a session-specific
account override because saved-account management remains a later slice.

## Architecture

### Database authorization and atomic operations

A fifth timestamped migration extends the Phase 2 least-privilege boundary.
Workflow tables remain unavailable to anonymous users. Authenticated reads are
granted only where an RLS policy proves that the row is an active public
session, belongs to the buyer, or belongs to a requester participating in that
session.

All multi-row or state-sensitive mutations are PostgreSQL
`SECURITY DEFINER` functions with an empty `search_path`, fully qualified
identifiers, explicit `auth.uid()` checks, and `authenticated`-only execute
grants. The functions, rather than browser-supplied owner IDs, establish the
buyer/requester identity and atomically maintain session participants, orders,
items, lifecycle timestamps, and derived order status.

The mutation API is:

- `create_titip_session(...) -> uuid`
- `upsert_titip_order(session_id, items_jsonb) -> uuid`
- `cancel_titip_order(order_id) -> void`
- `transition_titip_session(session_id, target_status) -> void`
- `update_titip_item(item_id, target_status, final_unit_price) -> void`

Direct authenticated insert/update/delete grants are not added to workflow
tables. Payment snapshot columns are therefore immutable after creation in
Phase 3.

### Workflow invariants

Session creation requires a future deadline and either one owned saved payment
account or a complete session-specific provider/account/holder override. The
database copies the selected values into the session and records the creator as
the `BUYER` participant.

Order upsert accepts a non-empty JSON array of structured items. It succeeds
only for an authenticated user, an `OPEN` session, and a deadline strictly in
the future. It creates the user's single order container on first submission
and replaces the user's requested items on edit. A cancelled order is terminal.
Cancellation marks the order and every item `CANCELLED`.

Session transitions are limited to:

```text
OPEN -> CLOSED | CANCELLED
CLOSED -> SHOPPING | CANCELLED
SHOPPING -> COMPLETED | CANCELLED
```

Only the session buyer can transition it. Completion is rejected while any
item remains `REQUESTED` or any purchased/delivered item lacks a final price.

Item management is available only to the buyer during `SHOPPING`.
`REQUESTED` items may become `PURCHASED` or `UNAVAILABLE`; purchased items may
receive or update a final price and may become `DELIVERED`. Unavailable items
have no final price. Order status is recalculated from item status after every
buyer mutation, and `delivered_at` is set only when all payable items are
delivered.

### Application boundaries

The frontend follows the Phase 2 feature pattern:

- Zod schemas own form normalization and user-facing validation.
- Narrow query modules map Supabase rows into UI-safe domain models.
- Server action handlers accept an injected authenticated Supabase client so
  authorization/error behavior can be unit-tested.
- Thin `"use server"` wrappers create the existing typed SSR client, call the
  handlers, revalidate affected routes, and redirect only after success.
- Client forms use `useActionState` and `useFormStatus` for pending and stable
  Indonesian error states.

The app adds these protected routes:

- `/sessions`
- `/sessions/new`
- `/sessions/[sessionId]`
- `/sessions/[sessionId]/order`
- `/sessions/[sessionId]/manage`

The dashboard becomes the compact workflow entry point and shows active
sessions, the current user's owned sessions, an empty state, and the primary
create-session action. Payment instructions display a masked account number in
general session views; Phase 3 does not add a full payment screen.

## Data flow

1. A protected Server Component validates claims and loads RLS-filtered data.
2. A client form submits `FormData` to a server action.
3. Zod rejects malformed or incomplete values before a database call.
4. The PostgreSQL function derives identity from `auth.uid()`, rechecks
   ownership/status/deadline, and performs the mutation atomically.
5. The action maps expected PostgreSQL failures to stable Indonesian messages.
6. On success, affected routes are revalidated and the user is redirected with
   a non-sensitive success marker.
7. The destination Server Component reloads authoritative data through RLS.

## Error and privacy behavior

- Missing claims are treated as unauthenticated; protected routing remains the
  responsibility of the existing Proxy and protected layout.
- Invalid UUIDs return a not-found state rather than reaching a query.
- Database authorization/deadline/state failures are shown as stable messages;
  raw SQL, account numbers, and internal error details are never rendered or
  logged.
- Active-session cards expose only the masked account number.
- No service-role client is introduced.
- No public session or anonymous ordering path is introduced.

## Responsive UI

Core pages are mobile-first from 320 px upward. Session and item information is
rendered as stacked cards on narrow screens, with full-width primary actions
and approximately 44 px touch targets. Desktop layouts use bounded two-column
grids where useful, but no workflow depends on a wide table. Long destinations,
notes, and currency values wrap without horizontal page scrolling.

## Verification

Test-driven implementation covers:

- Zod normalization and boundaries,
- action success/error mapping and trusted-user handling,
- active-session and detail mapping,
- database migration contracts,
- real local Supabase authorization, deadline, lifecycle, price, total, and
  cross-user isolation scenarios,
- browser acceptance for buyer creation, requester order submission/edit,
  buyer close/shopping/item/final-price/delivery management, and denied late or
  unrelated mutations,
- responsive browser checks at 320, 768, and 1440 px,
- lint, strict typecheck, unit tests, integration tests, build, database reset,
  and database lint.

README statuses are changed to `Done` only for requirements whose complete
database, UI, authorization, real-data acceptance, responsive, and
documentation checks pass. Partial requirements remain `In Progress` with the
remaining work stated explicitly.
