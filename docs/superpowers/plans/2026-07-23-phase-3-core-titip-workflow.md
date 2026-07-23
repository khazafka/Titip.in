# Phase 3 Core Titip Workflow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Deliver the authorized, responsive session-to-delivery titip workflow on top of the merged Phase 2 Supabase/Auth foundation.

**Architecture:** PostgreSQL security-definer functions atomically enforce identity, deadlines, ownership, and lifecycle rules while RLS filters every read. Next.js Server Components load authoritative data, narrow server-action handlers validate Zod input and call the functions through the existing anon-key SSR client, and client forms provide pending and stable Indonesian feedback.

**Tech Stack:** PostgreSQL/Supabase RLS and RPC, Next.js 16 App Router, React 19, TypeScript 5.9 strict mode, Zod 4, Vitest, Testing Library, Playwright.

## Global Constraints

- Implement only Phase 3: session creation/list/detail, order submit/edit/cancel, buyer session/item/final-price/delivery management, responsive UI, tests, and documentation.
- Do not add service-role application CRUD, public sessions, anonymous ordering, Storage, payment proofs, reminders, history/export, AI, or saved-account management.
- Derive every acting user from `auth.uid()` or validated server claims; never trust a client-supplied buyer/requester ID.
- Reject order creation, editing, and cancellation unless the session is `OPEN` and `order_deadline > now()`.
- Keep payment snapshot values immutable after session creation.
- Use Indonesian user-facing workflow copy and never expose raw database errors or full account numbers in general views.
- Apply TDD for every new behavior and keep the root README synchronized without marking partial requirements `Done`.

---

### Task 1: Database workflow authorization and operations

**Files:**
- Create: `BE/supabase/migrations/20260723144500_phase3_core_workflow.sql`
- Modify: `FE/src/test/migrations.test.ts`
- Modify: `FE/src/test/supabase.integration.test.ts`
- Modify: `FE/src/lib/supabase/database.types.ts`

**Interfaces:**
- Consumes: Phase 2 enums and the seven existing application tables.
- Produces:
  - `create_titip_session(text,text,timestamptz,timestamptz,uuid,text,text,text) returns uuid`
  - `upsert_titip_order(uuid,jsonb) returns uuid`
  - `cancel_titip_order(uuid) returns void`
  - `transition_titip_session(uuid,session_status) returns void`
  - `update_titip_item(uuid,item_status,bigint) returns void`
  - RLS-readable active/owned/participating workflow records.

- [x] **Step 1: Extend migration contract tests**

Add assertions that the fifth migration contains the five exact function names,
uses `security definer` plus `set search_path = ''`, revokes public execution,
grants only authenticated execution, adds active/participant session reads, and
does not grant direct workflow mutation privileges:

```ts
expect(sql).toContain("create or replace function public.create_titip_session");
expect(sql).toContain("create or replace function public.upsert_titip_order");
expect(sql).toContain("create or replace function public.cancel_titip_order");
expect(sql).toContain("create or replace function public.transition_titip_session");
expect(sql).toContain("create or replace function public.update_titip_item");
expect(sql).toMatch(/security definer\s+set search_path = ''/g);
expect(sql).not.toMatch(/grant (insert|update|delete).*titip_sessions/i);
```

- [x] **Step 2: Run the migration contract test and verify RED**

Run: `npm test -- src/test/migrations.test.ts`
Expected: FAIL because `20260723144500_phase3_core_workflow.sql` does not exist.

- [x] **Step 3: Add real authorization/lifecycle integration scenarios**

Extend the opt-in integration test with two authenticated users and one
outsider. Assert session snapshot creation, open-session visibility, outsider
write denial, multi-item order creation/edit, late edit denial, owner-only
cancel, valid and invalid session transitions, buyer-only purchase/final-price/
delivery mutations, derived totals, and unrelated closed-session invisibility.
Use RPC calls through anon-key JWT clients, for example:

```ts
const { data: sessionId, error } = await buyer.rpc("create_titip_session", {
  p_destination: "Kantin Selatan",
  p_description: "Makan siang",
  p_order_deadline: futureDeadline,
  p_estimated_departure_at: null,
  p_payment_account_id: null,
  p_payment_provider: "BCA",
  p_payment_account_number: "1234567890",
  p_payment_account_holder: "Buyer Test",
});
expect(error).toBeNull();
expect(sessionId).toEqual(expect.any(String));
```

- [x] **Step 4: Implement the migration**

Create policy helper functions that avoid RLS recursion, then implement the five
mutation functions with explicit null/auth/ownership/status/deadline checks.
Recalculate order status inside `update_titip_item`; set lifecycle timestamps in
the same statement as each transition. Revoke all function execution from
`public`, `anon`, and `authenticated`, then grant the five public workflow
functions to `authenticated` only.

- [x] **Step 5: Reset and lint the local database**

Run: `npx supabase@latest --workdir BE db reset`
Expected: all five migrations apply from empty state.

Run: `npx supabase@latest --workdir BE db lint --local`
Expected: no schema errors.

- [x] **Step 6: Generate and normalize database types**

Run:

```powershell
npx supabase@latest --workdir BE gen types typescript --local |
  Set-Content -Encoding utf8 FE/src/lib/supabase/database.types.ts
```

Format the generated file with the repository formatter conventions. Confirm
all five functions appear under `Database["public"]["Functions"]`.

- [x] **Step 7: Run database tests and verify GREEN**

Run: `npm test -- src/test/migrations.test.ts`
Expected: PASS.

Run: `npm run test:integration` with the documented local environment.
Expected: PASS for Phase 2 and Phase 3 real-RLS scenarios.

- [x] **Step 8: Commit**

```bash
git add BE/supabase/migrations/20260723144500_phase3_core_workflow.sql FE/src/test/migrations.test.ts FE/src/test/supabase.integration.test.ts FE/src/lib/supabase/database.types.ts
git commit -m "feat: secure Phase 3 workflow operations"
```

### Task 2: Session validation, actions, and queries

**Files:**
- Create: `FE/src/features/sessions/schemas.ts`
- Create: `FE/src/features/sessions/schemas.test.ts`
- Create: `FE/src/features/sessions/action-handlers.ts`
- Create: `FE/src/features/sessions/action-handlers.test.ts`
- Create: `FE/src/features/sessions/actions.ts`
- Create: `FE/src/features/sessions/queries.ts`
- Create: `FE/src/features/sessions/queries.test.ts`
- Create: `FE/src/features/sessions/types.ts`

**Interfaces:**
- Consumes: generated Supabase RPC types and authenticated user claims.
- Produces:
  - `sessionSchema`
  - `transitionSessionSchema`
  - `createSessionWithClient(client,userId,formData): Promise<SessionActionState>`
  - `transitionSessionWithClient(client,userId,formData): Promise<SessionActionState>`
  - `getActiveSessions(client,userId,now): Promise<SessionListResult>`
  - `getSessionDetail(client,userId,sessionId): Promise<SessionDetailResult>`
  - `"use server"` actions `createSessionAction` and `transitionSessionAction`.

- [x] **Step 1: Write failing schema tests**

Cover trimming, optional empty strings to `null`, a strictly future deadline,
complete override fields, saved-account selection, UUID/status validation, and
rejection of mixed saved/override sources:

```ts
expect(sessionSchema.safeParse(validOverride).success).toBe(true);
expect(sessionSchema.safeParse({ ...validOverride, destination: " " }).success).toBe(false);
expect(sessionSchema.safeParse({ ...validOverride, orderDeadline: past }).success).toBe(false);
```

- [x] **Step 2: Verify schema RED**

Run: `npm test -- src/features/sessions/schemas.test.ts`
Expected: FAIL because the schema module does not exist.

- [x] **Step 3: Implement schemas and verify GREEN**

Implement discriminated saved-account/override validation with stable Indonesian
messages and normalized ISO timestamps.

Run: `npm test -- src/features/sessions/schemas.test.ts`
Expected: PASS.

- [x] **Step 4: Write failing action/query tests**

Use narrow fake clients to assert claim/user presence, exact RPC arguments,
known database code/message mapping, active filtering, ownership flags, account
masking, totals computed only from purchased/delivered items, and
`missing | forbidden | query` detail failures.

- [x] **Step 5: Verify action/query RED**

Run:
`npm test -- src/features/sessions/action-handlers.test.ts src/features/sessions/queries.test.ts`
Expected: FAIL because handlers and queries do not exist.

- [x] **Step 6: Implement session domain modules**

Use these stable domain shapes:

```ts
export type SessionSummary = {
  id: string;
  destination: string;
  description: string | null;
  buyerName: string;
  buyerId: string;
  orderDeadline: string;
  estimatedDepartureAt: string | null;
  status: SessionStatus;
  isOwned: boolean;
  maskedAccount: string;
};

export type SessionActionState =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors?: Record<string, string[]> }
  | { status: "success"; sessionId: string; message: string };
```

Queries must select only required columns and map database snake_case rows at
the boundary. Actions call only the Phase 3 RPCs and never accept a user ID from
`FormData`.

- [x] **Step 7: Implement thin server wrappers**

Create the SSR client, validate `getClaims().data.claims.sub`, call the handler,
revalidate `/dashboard`, `/sessions`, and the affected detail path, then
redirect successful creates to `/sessions/{id}?created=1`.

- [x] **Step 8: Run focused tests and commit**

Run:
`npm test -- src/features/sessions`
Expected: all session tests PASS.

```bash
git add FE/src/features/sessions
git commit -m "feat: add session workflow domain"
```

### Task 3: Requester order validation and actions

**Files:**
- Create: `FE/src/features/orders/schemas.ts`
- Create: `FE/src/features/orders/schemas.test.ts`
- Create: `FE/src/features/orders/action-handlers.ts`
- Create: `FE/src/features/orders/action-handlers.test.ts`
- Create: `FE/src/features/orders/actions.ts`

**Interfaces:**
- Consumes: `upsert_titip_order`, `cancel_titip_order`,
  `update_titip_item`.
- Produces:
  - `orderItemsSchema`
  - `itemManagementSchema`
  - `saveOrderWithClient(...)`
  - `cancelOrderWithClient(...)`
  - `updateItemWithClient(...)`
  - server actions `saveOrderAction`, `cancelOrderAction`, and
    `updateItemAction`.

- [x] **Step 1: Write failing order schema tests**

Assert one-or-more item parsing, name/notes trimming, quantity 1â€“20, optional
non-negative integer estimated price, purchased final-price validation, UUIDs,
and rejection of unavailable items carrying a price.

- [x] **Step 2: Verify RED**

Run: `npm test -- src/features/orders/schemas.test.ts`
Expected: FAIL because the order schema module does not exist.

- [x] **Step 3: Implement schemas and verify GREEN**

Parse the client form's JSON `items` value with `JSON.parse` inside a Zod
transform/refinement and return field-safe Indonesian errors.

- [x] **Step 4: Write failing handler tests**

Assert exact JSON RPC payloads, missing-auth rejection, known deadline/state/
ownership error mapping, cancel success, item update success, and no redirect
or revalidation from injectable handlers.

- [x] **Step 5: Implement handlers and server actions**

Use the same `SessionActionState` convention, revalidate all affected session
paths, and redirect order saves/cancellations back to the authoritative session
detail.

- [x] **Step 6: Run focused tests and commit**

Run: `npm test -- src/features/orders`
Expected: all order tests PASS.

```bash
git add FE/src/features/orders
git commit -m "feat: add requester and buyer order actions"
```

### Task 4: Responsive session and requester UI

**Files:**
- Create: `FE/src/components/sessions/session-card.tsx`
- Create: `FE/src/components/sessions/session-form.tsx`
- Create: `FE/src/components/sessions/session-form.test.tsx`
- Create: `FE/src/components/orders/order-form.tsx`
- Create: `FE/src/components/orders/order-form.test.tsx`
- Create: `FE/src/app/(protected)/sessions/page.tsx`
- Create: `FE/src/app/(protected)/sessions/loading.tsx`
- Create: `FE/src/app/(protected)/sessions/error.tsx`
- Create: `FE/src/app/(protected)/sessions/new/page.tsx`
- Create: `FE/src/app/(protected)/sessions/[sessionId]/page.tsx`
- Create: `FE/src/app/(protected)/sessions/[sessionId]/order/page.tsx`
- Modify: `FE/src/app/(protected)/dashboard/page.tsx`
- Modify: `FE/src/app/globals.css`

**Interfaces:**
- Consumes: session/order actions, session query models, payment accounts
  filtered by owner RLS.
- Produces: protected session list/create/detail/order pages and a functional
  dashboard entry point.

- [x] **Step 1: Write failing component tests**

Verify saved-versus-override account controls, multiple-item add/remove,
serialized item JSON, edit prefill, disabled pending buttons, validation alerts,
masked account rendering, and touch-friendly action labels.

- [x] **Step 2: Verify component RED**

Run:
`npm test -- src/components/sessions src/components/orders`
Expected: FAIL because the components do not exist.

- [x] **Step 3: Implement reusable cards and forms**

Use semantic labels, `aria-live`, `useActionState`, `useFormStatus`, stable
field IDs, and no client-side owner IDs. Keep manual repeatable order entry
fully functional; do not render nonfunctional AI controls.

- [x] **Step 4: Implement routes and dashboard**

Every route validates claims and UUID params, handles query errors honestly,
uses `notFound()` for invisible/missing sessions, and renders explicit
loading/empty/success states. The detail page shows the current user's order
and only renders buyer/manage or requester/edit controls when authorized.

- [x] **Step 5: Implement responsive styling**

Add namespaced workflow classes with a 320 px single-column baseline, 44 px
controls, wrapping currency/text, and bounded desktop grids. Do not introduce a
wide table or horizontal page scrolling.

- [x] **Step 6: Run component tests, lint, and typecheck**

Run: `npm test -- src/components/sessions src/components/orders`
Expected: PASS.

Run: `npm run lint && npm run typecheck`
Expected: PASS with no warnings/errors.

- [x] **Step 7: Commit**

```bash
git add FE/src/components FE/src/app
git commit -m "feat: build responsive session and order flow"
```

### Task 5: Buyer management UI and browser acceptance

**Files:**
- Create: `FE/src/components/orders/item-management-form.tsx`
- Create: `FE/src/components/orders/item-management-form.test.tsx`
- Create: `FE/src/app/(protected)/sessions/[sessionId]/manage/page.tsx`
- Modify: `FE/e2e/auth.spec.ts`
- Create: `FE/e2e/core-workflow.spec.ts`
- Modify: `FE/src/app/globals.css`

**Interfaces:**
- Consumes: buyer-visible session detail, transition and item actions.
- Produces: raw requester-attributed shopping list, lifecycle controls,
  purchase/unavailable/final-price/delivery actions, totals, and real browser
  proof of the core workflow.

- [x] **Step 1: Write failing management component tests**

Assert valid action options by current session/item state, final price input
only for purchased/delivered items, unavailable totals excluded, and lifecycle
buttons labeled `Tutup pesanan`, `Mulai belanja`, `Selesaikan sesi`, or
`Batalkan sesi` only for their valid source status.

- [x] **Step 2: Verify RED and implement the management component/page**

Run:
`npm test -- src/components/orders/item-management-form.test.tsx`
Expected: FAIL before implementation and PASS afterward.

Render requester attribution, quantity, notes, estimated/final prices, line
totals, and session totals from raw rows. Keep all controls ordinary server
actions so authorization remains database-enforced.

- [x] **Step 3: Write real browser acceptance**

Use unique timestamped users. Register buyer and requester, create an override
session, verify active listing, submit/edit a two-item order, close/start
shopping as buyer, mark one purchased with final price and one unavailable,
mark the purchased item delivered, and verify the requester sees the derived
total/status. Add 320Ã—900, 768Ã—1024, and 1440Ã—1000 no-overflow checks.

- [x] **Step 4: Run browser acceptance**

Run: `npm run test:e2e` with local Supabase and the documented frontend
environment.
Expected: Phase 2 auth and Phase 3 workflow scenarios PASS in Edge.

- [x] **Step 5: Commit**

```bash
git add FE/src/components/orders/item-management-form.tsx FE/src/components/orders/item-management-form.test.tsx FE/src/app/(protected)/sessions/[sessionId]/manage/page.tsx FE/e2e FE/src/app/globals.css
git commit -m "feat: complete buyer shopping workflow"
```

### Task 6: Documentation and full verification

**Files:**
- Modify: `README.md`
- Modify: `FE/README.md`
- Modify: `BE/README.md`
- Modify: `BE/docs/data-model.md`
- Modify: `BE/docs/erd.md`
- Modify: `BE/docs/rls-matrix.md`
- Modify: `BE/docs/deployment.md`
- Modify: `BE/supabase/migrations/README.md`

**Interfaces:**
- Consumes: verified implementation and exact test output.
- Produces: accurate Phase 3 handoff, FR statuses, security boundaries, local
  commands, and remaining Phase 4+ work.

- [x] **Step 1: Update documentation from evidence**

Set the current phase to Phase 3, list exact files and operations, update only
fully proven FRs to `Done`, record partial payment-account/session/history
requirements accurately, retain audit findings, and name Phase 4 as the next
slice. Document the fifth migration, RLS/RPC model, and no-service-role rule.

- [x] **Step 2: Verify FR coverage**

Extract all `FR-*` IDs from `TITIPTIN_PRD.md` and `README.md`, sort unique IDs,
and assert both sets contain the same 62 IDs with no difference.

- [x] **Step 3: Run fresh full verification**

Run:

```powershell
Set-Location BE
npx supabase@latest db reset
npx supabase@latest db lint --local
Set-Location ..\FE
npm run lint
npm run typecheck
npm test
npm run test:integration
npm run test:e2e
npm run build
```

Expected: every command exits 0; report exact test counts and any dependency
audit findings separately.

- [x] **Step 4: Inspect final scope and secrets**

Run:

```powershell
git diff --check main...HEAD
git status --short --branch
git diff --stat main...HEAD
git grep -n -I -E "service_role|SUPABASE_SERVICE_ROLE_KEY|BEGIN (RSA|OPENSSH|EC) PRIVATE KEY"
```

Expected: clean diff check, no uncommitted implementation files after the final
commit, no private key, and no application service-role client.

- [x] **Step 5: Commit**

```bash
git add README.md FE/README.md BE/README.md BE/docs BE/supabase/migrations/README.md docs/superpowers/plans/2026-07-23-phase-3-core-titip-workflow.md
git commit -m "docs: record verified Phase 3 workflow"
```
