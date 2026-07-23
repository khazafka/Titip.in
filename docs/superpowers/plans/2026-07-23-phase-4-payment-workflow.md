# Phase 4 Secure Payment Workflow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver private requester proof upload/replacement, buyer review,
payment state transitions, and accurate per-session reconciliation.

**Architecture:** A PostgreSQL prepare/upload/finalize protocol binds an
authenticated requester to one generated private Storage object. Hardened RPCs
own payment state transitions, while server actions validate file bytes and
generate authorized 60-second signed URLs without returning raw paths in
general queries.

**Tech Stack:** Supabase PostgreSQL/RLS/Storage, Next.js 16 Server Actions,
React 19, TypeScript 5.9, Zod 4, Vitest, Playwright Edge.

## Global Constraints

- The Storage bucket must be private and named `payment-proofs`.
- Accept only JPG/JPEG, PNG, and WebP up to 5 MiB.
- Use authenticated user clients; never use service-role for application flow.
- Requesters own upload/replacement; the corresponding buyer owns review.
- Submission sets `PROOF_SUBMITTED`; confirmation sets `PAID`; rejection sets
  `PROOF_REJECTED`.
- Replacement deactivates the previous active proof.
- Never expose raw paths in general queries or log account numbers/URLs.
- Do not add reminders, history pages, export, AI, or dependency upgrades.
- Do not run `npm audit fix --force`.

---

### Task 1: Private Storage and payment transition migration

**Files:**
- Create: `BE/supabase/migrations/20260723160000_phase4_payment_workflow.sql`
- Modify: `FE/src/test/migrations.test.ts`
- Modify: `FE/src/lib/supabase/database.types.ts`

**Interfaces:**
- Produces: RPCs `prepare_payment_proof`, `discard_payment_proof`,
  `finalize_payment_proof`, `review_payment_proof`,
  `get_payment_proof_summary`, and Storage authorization helpers.
- Produces: generated path `<order UUID>/<proof UUID>.<jpg|png|webp>`.

- [ ] **Step 1: Add failing migration contract assertions**

Assert the sixth migration exists; bucket creation is private with 5 MiB and
MIME constraints; direct proof-path reads are revoked; all payment RPCs use
`SECURITY DEFINER`, empty `search_path`, explicit `auth.uid()`, and
authenticated-only execute grants; Storage policies cover insert/select/delete
without any public URL policy.

- [ ] **Step 2: Verify the migration test fails**

Run: `npm test -- src/test/migrations.test.ts`

Expected: failure because
`20260723160000_phase4_payment_workflow.sql` does not exist.

- [ ] **Step 3: Implement the migration**

Create the private bucket and policies. Implement prepare/finalize/discard and
buyer review functions with row locks and exact payment transitions. Provide a
safe proof summary excluding `storage_path`. Revoke direct authenticated
`payment_proofs` reads and grant only the required RPCs.

- [ ] **Step 4: Update generated database interface declarations**

Add the new RPC argument/result types without changing package dependencies.

- [ ] **Step 5: Verify the migration contracts pass**

Run: `npm test -- src/test/migrations.test.ts`

Expected: all migration contract tests pass.

- [ ] **Step 6: Commit**

```powershell
git add BE/supabase/migrations/20260723160000_phase4_payment_workflow.sql FE/src/test/migrations.test.ts FE/src/lib/supabase/database.types.ts
git commit -m "feat: secure payment proof persistence"
```

### Task 2: File validation and authenticated payment actions

**Files:**
- Create: `FE/src/features/payments/file-validation.ts`
- Create: `FE/src/features/payments/file-validation.test.ts`
- Create: `FE/src/features/payments/schemas.ts`
- Create: `FE/src/features/payments/schemas.test.ts`
- Create: `FE/src/features/payments/action-handlers.ts`
- Create: `FE/src/features/payments/action-handlers.test.ts`
- Create: `FE/src/features/payments/actions.ts`
- Modify: `FE/next.config.ts`

**Interfaces:**
- Produces: `validatePaymentProofFile(file)`,
  `validatePaymentProofBytes(file)`, `handleProofUpload`,
  `handlePaymentReview`, `uploadPaymentProofAction`,
  `reviewPaymentProofAction`, and `getPaymentProofUrlAction`.
- Signed URL lifetime: exactly 60 seconds.

- [ ] **Step 1: Write failing validation and handler tests**

Cover empty files, invalid declared MIME, files over 5,242,880 bytes, JPEG/PNG/
WebP signatures, spoofed signatures, generated-path upload sequencing,
finalization, cleanup after failure, requester-safe messages, buyer decisions,
and 60-second signed URL requests.

- [ ] **Step 2: Verify focused tests fail**

Run:
`npm test -- src/features/payments/file-validation.test.ts src/features/payments/schemas.test.ts src/features/payments/action-handlers.test.ts`

Expected: module-not-found failures for the payment feature.

- [ ] **Step 3: Implement minimal validation and handlers**

Use file type/size plus magic-byte validation. Accept a Supabase-compatible
client interface in handlers so tests verify real call arguments rather than
internal implementation. Never include a submitted filename in object paths.

- [ ] **Step 4: Implement server actions**

Use the authenticated SSR client, call prepare/upload/finalize, revalidate the
session routes, map safe errors, and construct signed URLs only after a safe
proof-summary authorization call. Do not log proof or account data.

- [ ] **Step 5: Permit 5 MiB multipart Server Actions**

Set `experimental.serverActions.bodySizeLimit` to `6mb` to allow multipart
overhead while retaining the stricter application/bucket 5 MiB check.

- [ ] **Step 6: Verify focused tests pass**

Run the focused command from Step 2.

Expected: all payment validation/action tests pass.

- [ ] **Step 7: Commit**

```powershell
git add FE/next.config.ts FE/src/features/payments
git commit -m "feat: add authenticated payment actions"
```

### Task 3: Payment projection and reconciliation

**Files:**
- Create: `FE/src/features/payments/types.ts`
- Create: `FE/src/features/payments/presentation.ts`
- Create: `FE/src/features/payments/queries.ts`
- Create: `FE/src/features/payments/queries.test.ts`
- Modify: `FE/src/features/sessions/types.ts`
- Modify: `FE/src/features/sessions/queries.ts`
- Modify: `FE/src/features/sessions/queries.test.ts`

**Interfaces:**
- Produces: requester proof summary without path,
  `calculateReconciliation(orders)`, status labels, and session detail fields
  for full dedicated account instructions.
- Reconciliation: purchased total, paid total, outstanding balance, and counts
  for `UNPAID`, `PROOF_SUBMITTED`, `PROOF_REJECTED`, and `PAID`.

- [ ] **Step 1: Write failing projection/calculation tests**

Assert paid total includes only `PAID` orders, outstanding equals purchased
minus paid, zero-value orders do not inflate money, every payment status count
is correct, proof summaries omit `storage_path`, and general summary mapping
still masks account numbers.

- [ ] **Step 2: Verify tests fail for missing payment projections**

Run:
`npm test -- src/features/payments/queries.test.ts src/features/sessions/queries.test.ts`

Expected: missing module/types or missing reconciliation fields.

- [ ] **Step 3: Implement the projections**

Extend session detail only with the full snapshot needed by the protected
dedicated payment section. Keep list/card queries masked. Read proof metadata
through the safe RPC and derive reconciliation from authoritative order/item
rows.

- [ ] **Step 4: Verify focused tests pass**

Run the command from Step 2.

Expected: all query and masking tests pass.

- [ ] **Step 5: Commit**

```powershell
git add FE/src/features/payments FE/src/features/sessions
git commit -m "feat: derive payment reconciliation"
```

### Task 4: Responsive requester and buyer payment UI

**Files:**
- Create: `FE/src/components/payments/payment-proof-form.tsx`
- Create: `FE/src/components/payments/payment-proof-form.test.tsx`
- Create: `FE/src/components/payments/payment-review-card.tsx`
- Create: `FE/src/components/payments/payment-review-card.test.tsx`
- Modify: `FE/src/app/(protected)/sessions/[sessionId]/page.tsx`
- Modify: `FE/src/app/(protected)/sessions/[sessionId]/manage/page.tsx`
- Modify: `FE/src/app/globals.css`

**Interfaces:**
- Consumes: payment actions, safe proof summaries, dedicated snapshot, and
  reconciliation projection.
- Produces: accessible upload/replacement form, on-demand proof viewer,
  confirm/reject form, and responsive metrics/cards.

- [ ] **Step 1: Write failing component tests**

Assert accepted file types, 5 MB guidance, client validation, sensitive-crop
warning, rejected replacement state, amount owed, proof loading button,
confirm/reject controls, and payment status text.

- [ ] **Step 2: Verify component tests fail**

Run:
`npm test -- src/components/payments/payment-proof-form.test.tsx src/components/payments/payment-review-card.test.tsx`

Expected: component modules do not exist.

- [ ] **Step 3: Implement requester UI**

Render full account data only inside the dedicated protected payment card.
Render amount owed, status/reason, upload/replacement control, and never render
proof path.

- [ ] **Step 4: Implement buyer UI**

Render reconciliation metrics and per-requester review cards. Load a 60-second
signed URL only on explicit action and render it in a bounded responsive image.

- [ ] **Step 5: Add responsive styles and verify tests**

Run the focused component tests.

Expected: all payment component tests pass.

- [ ] **Step 6: Commit**

```powershell
git add FE/src/components/payments FE/src/app
git commit -m "feat: build responsive payment workflow"
```

### Task 5: Live Supabase and Edge payment acceptance

**Files:**
- Modify: `FE/src/test/supabase.integration.test.ts`
- Create: `FE/e2e/payment-workflow.spec.ts`

**Interfaces:**
- Validates the production RPC, RLS, Storage, signed URL, action, and page
  boundaries as one payment flow.

- [ ] **Step 1: Add failing live integration scenarios**

Create buyer, requester, unrelated requester, and unrelated buyer users.
Exercise prepare/upload/finalize, owner denial, Storage read denial/allow,
invalid type/size, rejection, replacement, inactive prior proof, confirmation,
private/signed access, and reconciliation state.

- [ ] **Step 2: Run the integration test and confirm the intended failures**

Run:
`$env:RUN_SUPABASE_INTEGRATION='1'; npm run test:integration`

Expected before the migration is applied: payment RPC or policy failures.

- [ ] **Step 3: Reset the local database and run integration green**

Run:
`npx supabase --workdir ../BE db reset`

Then rerun the integration command with current local URL/anon/service fixture
values. Expected: all live scenarios pass. The service-role value is permitted
only for isolated test fixture setup, never application code.

- [ ] **Step 4: Add the failing Edge flow**

Drive buyer/requester registration, session/order completion, initial proof,
buyer rejection, replacement, buyer confirmation, reconciliation, and
320/768/1440 responsive checks.

- [ ] **Step 5: Run Edge acceptance green**

Run: `npm run test:e2e`

Expected: Auth, core workflow, and payment workflow scenarios pass in Edge.

- [ ] **Step 6: Commit**

```powershell
git add FE/src/test/supabase.integration.test.ts FE/e2e/payment-workflow.spec.ts
git commit -m "test: cover secure payment workflow"
```

### Task 6: Documentation, verification, and publication

**Files:**
- Modify: `README.md`
- Modify: `BE/README.md`
- Modify: `BE/docs/data-model.md`
- Modify: `BE/docs/erd.md`
- Modify: `BE/docs/rls-matrix.md`
- Modify: `BE/docs/storage-policy.md`
- Modify: `BE/docs/deployment.md`
- Modify: `BE/supabase/migrations/README.md`
- Modify: `FE/README.md`

**Interfaces:**
- Produces: exact FR ledger, migration/policy documentation, remaining P0,
  audit findings, blockers, and unverified hosted behavior.

- [ ] **Step 1: Update documentation from verified behavior**

Set `FR-PAYMENT-001` through `FR-PAYMENT-007`,
`FR-HISTORY-004`, and `FR-HISTORY-005` according to completed acceptance.
Correct `FR-AI-006` to partial status because manual entry exists while future
AI coexistence is unverified. Preserve the documented 1 moderate/2 high audit
findings and all excluded scope.

- [ ] **Step 2: Run the full verification suite**

Run lint, typecheck, unit tests, live integration, Edge, build, database reset,
database lint, migration/README FR parity, `git diff --check`, tracked artifact
scan, and credential-shaped-value scan.

Expected: all commands exit zero except `npm audit`, which remains exactly
1 moderate and 2 high and is documented without remediation.

- [ ] **Step 3: Commit the verified handoff**

```powershell
git add README.md BE FE/README.md
git commit -m "docs: record verified Phase 4 payment workflow"
```

- [ ] **Step 4: Push and create a draft PR**

Push `agent/phase-4-payment-workflow`, create an open draft PR to `main` titled
`feat: implement secure payment proof and reconciliation workflow`, inspect
remote HEAD/PR state, and confirm `merged=false`.

