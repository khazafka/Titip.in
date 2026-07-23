# Phase 2 Database and Authentication Design

## Scope

Phase 2 implements the P0 database and authentication foundation defined by
`TITIPTIN_PRD.md`. It does not implement the Phase 3 titip workflow, Phase 4
Storage workflow, reminders, Excel export, or AI.

The phase creates exactly four PostgreSQL enums and seven application tables:

- `session_status`
- `order_status`
- `item_status`
- `payment_status`
- `profiles`
- `payment_accounts`
- `titip_sessions`
- `session_participants`
- `orders`
- `order_items`
- `payment_proofs`

The `reminders` table, reminder enum and generation logic, Storage bucket and
Storage policies, export code, AI code, and all other P1/P2 behavior remain
deferred.

## Database Architecture

Four timestamped migrations under `BE/supabase/migrations/` establish the
database in dependency order:

1. `20260723131000_extensions_and_status_enums.sql` enables `pgcrypto` and
   defines the four PRD status enums.
2. `20260723131100_core_schema.sql` creates the seven approved tables,
   constraints, foreign keys, and indexes.
3. `20260723131200_profile_and_updated_at_triggers.sql` creates a reusable
   `updated_at` trigger and a secure `auth.users` profile trigger.
4. `20260723131300_initial_rls_policies.sql` applies explicit grants, enables
   RLS on every application table, and defines least-privilege policies.

All identifiers are UUIDs and all application timestamps are `timestamptz`.
Database constraints enforce PRD length, range, uniqueness, MIME-type, and
active-proof invariants. Financial totals remain derived and are not stored.

## Profile Creation

`public.handle_new_user()` runs after insertion into `auth.users`. It is a
`SECURITY DEFINER` function with `search_path = ''` and fully qualified object
names.

The function treats `raw_user_meta_data.display_name` only as untrusted input.
It removes control characters, trims whitespace, and accepts the value only
when its normalized length is between 1 and 100 characters. Otherwise it tries
the normalized email local-part and finally falls back to `Pengguna`.

The trigger inserts exactly one profile whose primary key is the Auth user ID.
Signup failures caused by the trigger are surfaced as registration errors; the
frontend never inserts profile rows with a service-role client.

## Authorization Model

Anonymous roles receive no privileges on application tables. Authenticated
roles receive only the operations required by the current phase:

- `profiles`: select and update the row whose `id = auth.uid()`.
- `payment_accounts`: owner-only select, insert, update, and delete.
- `titip_sessions`: buyer-only select.
- `session_participants`: participant-self or owning-buyer select.
- `orders`: requester or owning-buyer select.
- `order_items`: requester or owning-buyer select through the parent order.
- `payment_proofs`: uploader, requester, or owning-buyer select.

No authenticated mutation privileges or policies are added for sessions,
participants, orders, items, or payment proofs. Later phases must introduce
their mutation paths with the corresponding deadline, state-transition, field,
and ownership protections.

RLS is enabled explicitly even when the Supabase project-level automatic-RLS
setting is enabled. Proxy is an optimistic routing and cookie-refresh layer;
the protected layout verifies claims and database access remains governed by
RLS.

## Frontend Authentication

The existing browser, server, and Proxy clients remain anon-key clients and are
typed with a Phase 2 `Database` definition. No ordinary user flow imports or
constructs a service-role client.

Auth routes:

- `/login`: email/password form, Zod validation, pending state, field errors,
  authentication error, safe `next` redirect, and registration link.
- `/register`: display name, email, password, password confirmation, visible
  password requirements, validation errors, pending state, signup error, and
  email-confirmation success state.

Server actions call Supabase Auth through the cookie-aware server client:

- registration calls `signUp` and sends only validated `display_name` metadata;
- login calls `signInWithPassword`;
- logout calls `signOut`;
- redirects are limited to internal application paths.

If registration returns a session, the user goes to `/dashboard`. If email
confirmation is enabled and no session is returned, the form shows a clear
confirmation message.

## Protected Profile Loading

Proxy refreshes authentication cookies and redirects unauthenticated requests
for private route prefixes. The protected layout independently calls
`getClaims()` before rendering.

The dashboard loads the current user's profile through the authenticated server
client. The query is subject to the owner's profile RLS policy. A missing or
failed profile query renders a recoverable error state and never fabricates a
mock profile. The dashboard shows the display name, authenticated email, and a
logout action without implementing Phase 3 dashboard data.

## UI and Responsive Behavior

Auth pages use a shared mobile-first shell and form styles:

- full-width controls and at least 44-pixel action targets on narrow screens;
- a single-column form at approximately 320 pixels;
- balanced split layout at tablet and desktop widths;
- visible focus, validation, pending, error, and success states;
- no horizontal scrolling.

The landing page gains login and registration actions. The dashboard remains
limited to authenticated identity and Phase 2 status.

## Testing and Verification

TDD covers:

- registration and login validation;
- safe redirect behavior;
- Supabase error-to-user-message mapping;
- protected/public route classification;
- authenticated profile result handling;
- auth form rendering and required fields;
- migration inventory and security statements.

Verification commands:

```powershell
cd FE
npm run lint
npm run typecheck
npm test
npm run build
```

When Docker and Supabase CLI are available:

```powershell
npx supabase db reset --workdir BE
npx supabase db lint --workdir BE --local
```

If the local stack is unavailable, the exact tooling blocker is recorded and no
database application is claimed. Changed pages are inspected at 320, 768, and
1440 pixel widths using an available headless browser.

## README and FR Status

The root README records the migration files, unapplied/applied state, security
controls, test evidence, responsive checks, and remaining remote acceptance
work.

Unless real Supabase-backed registration, profile creation, login, profile
loading, logout, and unauthorized-access checks all succeed:

- `FR-AUTH-001`: `Not Started` to `In Progress`
- `FR-AUTH-002`: `Not Started` to `In Progress`
- `FR-AUTH-003`: remains `In Progress`
- `FR-PROFILE-001`: `Not Started` to `In Progress`

No Auth or Profile FR is marked `Done` from source code, static migration
inspection, mocked tests, or UI rendering alone.
