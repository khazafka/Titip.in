# TitipTin

## Project Overview

TitipTin is an approved responsive workplace web application for coordinating
informal food and drink purchasing requests. A buyer opens a temporary session,
requesters submit structured items, the buyer records purchase and delivery
results, and participants reconcile payment through private proof submission.

`TITIPTIN_PRD.md` defines the required target state. This README
is the living record of the state that actually exists.

Current phase: **Phase 4 — Secure payment workflow**.

The repository now provides a real Supabase-backed authentication flow, secure
profile creation, protected routing, typed browser/server clients, authorized
session/order operations, a responsive session-to-delivery workflow, private
payment-proof submission and buyer review, and basic payment reconciliation.
It does not yet provide payment-account management, reminders, complete history
pages/search, export, or AI workflows.

## Repository Structure

```text
.
├── README.md
├── TITIPTIN_PRD.md
├── docs/
│   └── superpowers/plans/
├── FE/
│   ├── e2e/                     # Real Auth, core, and payment browser acceptance
│   ├── src/app/                 # Landing, auth, dashboard, and session routes
│   ├── src/features/            # Auth, profile, session, order, and payment domains
│   ├── src/lib/                 # Environment, routing, and typed Supabase clients
│   ├── public/models/           # AI model policy; no model committed
│   ├── package.json
│   └── .env.example
└── BE/
    ├── supabase/
    │   ├── config.toml
    │   ├── migrations/          # Schema, RLS, workflow, and private Storage
    │   ├── functions/           # Roadmap only
    │   └── seed.sql             # Intentionally no mock data
    ├── docs/                    # Data, RLS, Storage, AI, deployment boundaries
    └── .env.example
```

The PRD names `middleware.ts`; Next.js 16 renamed this network boundary to
`proxy.ts`. The frontend uses the current `proxy.ts` convention while
preserving the required authentication/session-refresh responsibility.

## Approved Scope

### In Scope

#### Authentication and profiles

- registration,
- login,
- logout,
- protected routes,
- basic user profile,
- display name,
- optional default payment account,
- profile editing.

#### Titip sessions

- create session,
- destination or merchant,
- optional session description,
- order deadline,
- estimated departure time,
- selected payment account,
- active session list,
- session detail,
- manual session closure,
- automatic order rejection after deadline,
- shopping status,
- completion,
- cancellation,
- session history.

#### Orders

- one requester may submit multiple items,
- item name,
- quantity,
- optional estimated unit price,
- notes,
- edit own order while open,
- cancel own order while open,
- purchase status,
- unavailable status,
- final unit price,
- final line total,
- delivery status.

#### Payment workflow

- buyer payment account,
- payment-account snapshot per session,
- amount owed,
- proof-of-payment image upload,
- buyer proof review,
- proof rejection,
- proof replacement,
- buyer payment confirmation,
- outstanding-balance calculation.

#### Reminders

- in-app reminder cards,
- unpaid-order reminders,
- pending-proof reminders,
- rejected-proof reminders,
- final-price-available reminders,
- near-deadline session reminders,
- unread indicators.

#### History and reconciliation

- sessions created by the user,
- sessions joined by the user,
- full buyer-side history,
- requester-specific history,
- item-level details,
- payment statuses,
- financial summary,
- unpaid indicators,
- date filtering,
- destination search.

#### Excel export

- one session per XLSX file,
- buyer-only export,
- session summary sheet,
- order-item sheet,
- payment-summary sheet,
- account-number masking,
- formula-injection protection,
- no payment-proof image in the workbook.

#### AI

- client-side Qwen model,
- informal order parsing,
- ambiguity detection,
- editable preview,
- manual fallback,
- optional grouped shopping summary if time permits.

#### Responsive behavior

- desktop, tablet, and mobile layouts,
- touch-friendly controls,
- mobile cards instead of oversized tables,
- mobile navigation,
- responsive forms, dialogs, and sheets.

#### Documentation

- root, frontend, and backend READMEs,
- scope and functional-requirement tracking,
- blockers, deferred work, and known issues,
- deployment and environment instructions,
- security implementation status.

### Out of Scope

- OCR,
- menu-image extraction,
- receipt OCR,
- bank-transfer OCR,
- payment-proof OCR,
- automatic payment verification,
- open-banking integration,
- payment gateway,
- refunds,
- payment splitting by percentage,
- service fees,
- WhatsApp reminders,
- email reminders,
- SMS reminders,
- browser push notifications,
- native mobile notifications,
- real-time GPS,
- delivery tracking,
- restaurant APIs,
- GoFood integration,
- GrabFood integration,
- ShopeeFood integration,
- chat inside a session,
- voice ordering,
- food recommendations,
- employee workload analysis,
- attendance tracking,
- manager approval,
- multiple buyers in one session,
- multi-company tenancy,
- public session access,
- anonymous ordering,
- custom model fine-tuning during the speedrun,
- model inference in a Vercel serverless function,
- public payment-proof URLs.

## Functional Requirements Status

Allowed statuses are `Not Started`, `In Progress`, `Done`, `Blocked`,
`Deferred`, and `Removed`. A requirement is marked `Done` only after its
applicable UI, backend, validation, authorization, states, responsive behavior,
real-data acceptance, and documentation checks pass.

| ID | Requirement | Priority | Status | Notes |
|---|---|---:|---|---|
| FR-AUTH-001 | Register with email and password | P0 | Done | Supabase Auth registration, Zod validation, pending/error/confirmation states, secure display-name metadata, responsive UI, and real local browser acceptance pass. |
| FR-AUTH-002 | Log in and log out | P0 | Done | Supabase Auth login/logout actions, safe errors, pending states, session clearing, and real local browser acceptance pass. |
| FR-AUTH-003 | Protect all non-authentication application pages | P0 | Done | Proxy refreshes sessions and optimistically redirects; the protected layout revalidates claims; RLS remains the data boundary. Anonymous `/dashboard` access and authenticated redirect behavior pass browser/HTTP tests. |
| FR-PROFILE-001 | Maintain one profile per authenticated user | P0 | Done | `profiles` has a 1:1 `auth.users` FK, secure creation trigger, owner RLS, authenticated loader, loading/error UI, and real local trigger/RLS/browser acceptance. |
| FR-PROFILE-002 | Update display name | P1 | Not Started | No profile UI or data mutation exists. |
| FR-PROFILE-003 | Manage optional payment accounts | P0 | In Progress | Completed: constrained table, one-default index, and owner-only CRUD RLS. Remaining: profile management UI, Zod validation, masking, and browser acceptance. |
| FR-SESSION-001 | Create a titip session | P0 | Done | Authenticated Zod form calls an atomic identity-safe RPC, redirects to detail, and passes real browser/RLS acceptance. |
| FR-SESSION-002 | Store destination, deadline, buyer, status, and account snapshot | P0 | Done | Database constraints plus the creation RPC derive the buyer, start `OPEN`, and copy validated payment details atomically. |
| FR-SESSION-003 | Support description and estimated departure time | P1 | Done | Both optional fields are validated, persisted, rendered, and browser-accessible in the session flow. |
| FR-SESSION-004 | List active open sessions | P0 | Done | Dashboard and `/sessions` show only RLS-readable `OPEN` sessions whose deadline is still in the future, with loading/error/empty states. |
| FR-SESSION-005 | Restrict lifecycle actions to the buyer | P0 | Done | Buyer-only RPC enforces the approved forward transitions and timestamps; outsider denial passes real local integration. |
| FR-SESSION-006 | Reject order mutations after deadline | P0 | Done | Atomic submit/edit/cancel RPCs recheck both `OPEN` and `order_deadline > now()`; late mutation denial passes real integration. |
| FR-SESSION-007 | Preserve completed and cancelled sessions | P0 | Done | Lifecycle changes retain rows and participant access; completed-session requester access and outsider denial pass real integration. |
| FR-ORDER-001 | Create one multi-item order per requester/session | P0 | Done | Responsive repeatable manual form and atomic RPC maintain one requester container with multiple items. |
| FR-ORDER-002 | Require item name and quantity | P0 | Done | Zod and PostgreSQL enforce trimmed names plus integer quantity 1–20; form and real browser acceptance pass. |
| FR-ORDER-003 | Support notes and estimated unit price | P1 | Done | Optional notes and non-negative integer estimated prices are editable, persisted, and shown to the buyer. |
| FR-ORDER-004 | Edit own order while the session is open | P0 | Done | Owner-only atomic item replacement works only before close/deadline and passes browser plus RLS acceptance. |
| FR-ORDER-005 | Cancel own order while the session is open | P0 | Done | Owner-only cancel atomically marks the order/items `CANCELLED` and is blocked after close/deadline. |
| FR-ORDER-006 | Let the buyer view non-cancelled orders | P0 | Done | Buyer RLS and the responsive manage page expose requester-attributed raw orders/items for owned sessions. |
| FR-ORDER-007 | Let the buyer update purchase status | P0 | Done | Buyer-only shopping RPC and controls support purchased/unavailable results; requester/outsider mutation denial passes. |
| FR-ORDER-008 | Let the buyer enter final unit prices | P0 | Done | Buyer-only shopping control accepts non-negative integer unit prices and blocks delivery/completion when required prices are absent. |
| FR-ORDER-009 | Calculate final line and requester totals | P0 | Done | UI derives quantity × final price only for purchased/delivered items; unavailable/cancelled items are excluded and real totals pass. |
| FR-ORDER-010 | Let the buyer mark purchased items delivered | P0 | Done | Only purchased items with a final price may become delivered; derived order status/timestamp and requester visibility pass. |
| FR-PAYMENT-ACCOUNT-001 | Save one or more payment accounts | P0 | In Progress | Constrained persistence and owner-only CRUD RLS pass local cross-user tests. Management UI, validation, and masking remain. |
| FR-PAYMENT-ACCOUNT-002 | Select saved or session-specific account | P0 | Done | Session creation reads owner-scoped saved accounts and always supports a complete session override. |
| FR-PAYMENT-ACCOUNT-003 | Snapshot selected account into the session | P0 | Done | Creation RPC copies an owned saved account or validated override; no direct client update grant can mutate the snapshot. |
| FR-PAYMENT-ACCOUNT-004 | Mask account numbers outside payment instructions | P0 | Done | Dashboard, cards, detail, and saved-account choice show only the last four digits; full details are not rendered in general views. |
| FR-PAYMENT-001 | Upload one active proof image per order | P0 | Done | The requester-only prepare/upload/finalize flow stores generated object names, activates one proof, sets `PROOF_SUBMITTED`, and passes local RLS/browser acceptance. |
| FR-PAYMENT-002 | Accept JPG/JPEG/PNG/WebP up to 5 MB | P0 | Done | Client and server validate MIME, size, non-empty content, and JPEG/PNG/WebP signatures; the private bucket repeats the 5 MiB and MIME limits. Invalid MIME and oversize denial pass real integration. |
| FR-PAYMENT-003 | Store proof in a private Supabase bucket | P0 | Done | The migration creates the non-public `payment-proofs` bucket and object policies; public URL retrieval fails in real local acceptance. |
| FR-PAYMENT-004 | Restrict proof access to requester and buyer | P0 | Done | Raw metadata reads are revoked, object reads require requester or corresponding buyer authorization, and authorized 60-second signed URLs pass requester/buyer/outsider tests. |
| FR-PAYMENT-005 | Let the buyer confirm or reject proof | P0 | Done | Only the corresponding non-requester session buyer can confirm to `PAID` or reject to `PROOF_REJECTED`; requester, unrelated buyer, and buyer self-review denials pass. |
| FR-PAYMENT-006 | Replace rejected proof | P1 | Done | A rejected order owner can submit a replacement; finalization deactivates the previous proof and returns the order to `PROOF_SUBMITTED`. |
| FR-PAYMENT-007 | Store proof lifecycle timestamps | P0 | Done | Submission, rejection, and verification timestamps are written by authenticated-only RPCs and verified against the real local database. |
| FR-REMINDER-001 | Remind requesters of delivered unpaid orders | P0 | Not Started | No reminder derivation or UI exists. |
| FR-REMINDER-002 | Remind buyers of pending proof review | P0 | Not Started | No reminder derivation or UI exists. |
| FR-REMINDER-003 | Remind requesters when proof is rejected | P1 | Not Started | No reminder derivation or UI exists. |
| FR-REMINDER-004 | Remind requesters when final prices are available | P1 | Not Started | No reminder derivation or UI exists. |
| FR-REMINDER-005 | Support read/unread reminder state | P1 | Not Started | No reminder schema or mutation exists. |
| FR-REMINDER-006 | Avoid duplicate active reminders | P1 | Not Started | No deduplication constraint or function exists. |
| FR-HISTORY-001 | Preserve completed and cancelled records | P0 | Done | Completed/cancelled session, participant, order, and item rows remain persisted and authorized participants retain detail access. |
| FR-HISTORY-002 | Show buyers complete owned-session history | P0 | Not Started | No history query, policy, or UI exists. |
| FR-HISTORY-003 | Show requesters joined-session history | P1 | Not Started | No history query, policy, or UI exists. |
| FR-HISTORY-004 | Show purchased, paid, and outstanding totals | P0 | Done | Buyer management derives purchased, confirmed-paid, and outstanding totals from final item prices and payment state; unit, integration, and browser acceptance pass. |
| FR-HISTORY-005 | Identify payment-state counts and requesters | P0 | Done | Buyer management shows each requester and counts `UNPAID`, `PROOF_SUBMITTED`, `PROOF_REJECTED`, and `PAID` orders. |
| FR-HISTORY-006 | Search and filter history | P1 | Not Started | No history UI exists. |
| FR-EXPORT-001 | Export an owned session as XLSX | P1 | Not Started | No endpoint or generator exists. |
| FR-EXPORT-002 | Include three required workbook sheets | P1 | Not Started | No workbook generator exists. |
| FR-EXPORT-003 | Exclude proof data and full account numbers | P0 | Not Started | Restriction is documented; no export exists to verify. |
| FR-EXPORT-004 | Verify buyer ownership before export | P0 | Not Started | No export authorization exists. |
| FR-EXPORT-005 | Neutralize spreadsheet formula injection | P0 | Not Started | No spreadsheet sanitizer exists. |
| FR-AI-001 | Parse informal Indonesian order text | P2 | Not Started | AI implementation is excluded from the approved Phase 4 boundary. |
| FR-AI-002 | Return items and ambiguity warnings | P2 | Not Started | AI implementation is excluded from the approved Phase 4 boundary. |
| FR-AI-003 | Validate AI output with Zod | P0 when AI is implemented | Not Started | Boundary is documented; no AI output exists. |
| FR-AI-004 | Use editable preview and never auto-submit | P0 when AI is implemented | Not Started | Boundary is documented; no preview exists. |
| FR-AI-005 | Run Transformers.js and ONNX client-side | P2 | Not Started | Dependency is installed; no model or inference code exists. |
| FR-AI-006 | Preserve independent manual order entry | P0 | In Progress | The complete manual multi-item order form works independently. Coexistence with a future optional AI parser remains unverified because AI is not implemented. |
| FR-AI-007 | Keep raw list authoritative over AI summary | P2 | Not Started | Boundary is documented; no summary exists. |
| FR-DOC-001 | Maintain root README after meaningful updates | P0 | In Progress | Completed: README created and updated through Phase 4. Remaining: update it after every later meaningful change. |
| FR-DOC-002 | Track every approved FR and status | P0 | In Progress | Completed: all 62 PRD FRs are present. Remaining: keep statuses and notes synchronized as implementation proceeds. |
| FR-DOC-003 | List completed, remaining, blocked, known, and deferred work | P0 | In Progress | Completed: required status sections exist. Remaining: maintain them throughout the project. |
| FR-DOC-004 | Do not mark an FR Done before its definition of done | P0 | In Progress | Completed: no partial or scaffold-only feature is marked Done. Remaining: enforce the rule for every future phase. |

## Completed Work

Phase 4 adds the following to the verified Phase 3 foundation:

- two clean-reset-compatible Phase 4 migrations creating the private
  `payment-proofs` bucket, Storage policies, five payment RPCs, stored-object
  metadata binding, and reconciliation amount locks,
- requester-only proof preparation/finalization with generated object paths,
- layered MIME, maximum-size, non-empty, and file-signature validation,
- safe proof summaries without raw paths plus authorized 60-second signed URLs,
- buyer-only confirmation/rejection with self-payment review explicitly denied,
- rejected-proof replacement that deactivates the previous active proof,
- server-controlled `PROOF_SUBMITTED`, `PROOF_REJECTED`, and `PAID` transitions
  and timestamps,
- responsive requester instructions/upload and buyer review/reconciliation UI,
- purchased, paid, outstanding, and per-status requester reconciliation,
- real local requester/buyer/unrelated-user Storage and payment acceptance,
- real Edge acceptance for rejection, replacement, confirmation, and mobile UI.

### Changed files

Database:

- `BE/supabase/migrations/20260723160000_phase4_payment_workflow.sql`
- `BE/supabase/migrations/20260723170000_phase4_payment_hardening.sql`

Frontend application:

- `FE/src/app/(protected)/sessions/[sessionId]/page.tsx`
- `FE/src/app/(protected)/sessions/[sessionId]/manage/page.tsx`
- `FE/src/app/globals.css`, `FE/next.config.ts`
- `FE/src/components/payments/**`
- `FE/src/features/payments/**`
- `FE/src/features/sessions/queries.ts`, `FE/src/features/sessions/types.ts`
- `FE/src/lib/supabase/database.types.ts`

Tests and tooling:

- `FE/src/test/migrations.test.ts`
- `FE/src/test/supabase.integration.test.ts`
- `FE/e2e/payment-workflow.spec.ts`
- colocated payment validation, action, projection, and component tests

Documentation:

- `README.md`, `FE/README.md`, `BE/README.md`
- `BE/docs/data-model.md`, `BE/docs/erd.md`, `BE/docs/rls-matrix.md`
- `BE/docs/storage-policy.md`, `BE/docs/deployment.md`
- `BE/supabase/migrations/README.md`
- Phase 4 design and implementation plan under `docs/superpowers/`.

## Verification Status

Phase 4 verification on 2026-07-23:

| Check | Result |
|---|---|
| `npm run lint` | Passed |
| `npm run typecheck` | Passed with strict TypeScript |
| `npm test` | Passed: 26 files and 99 unit/contract tests; 3 opt-in live tests skipped by design |
| `npm run test:integration` | Passed: 3 real local scenarios, including private upload/access/expiry/review/replacement/reconciliation |
| `npm run test:e2e` | Passed: 3 Edge scenarios covering Auth, core titip, and the complete two-user payment workflow |
| `npm run build` | Passed; all public, Auth, dashboard, session, order, manage, and payment-enhanced routes compiled |
| `supabase db reset --local` | Passed; all seven timestamped migrations applied from an empty database |
| `supabase db lint --local` | Passed with no schema errors |
| Anonymous `GET /dashboard` | HTTP 307 to `/login?next=/dashboard` |
| Responsive UI | Core widths remain covered at 320, 768, and 1440 px; requester and buyer payment views passed at 390×844 without horizontal overflow |
| PRD/README FR comparison | Passed: 62 PRD IDs and 62 README IDs, no differences |
| Local Supabase | Used for migration, Auth, RLS, private Storage, signed URL, payment, and browser acceptance |
| `npm audit` | Attention required: 1 moderate and 2 high dependency findings; no forced breaking upgrade applied |

## Remaining Work

### P0

- payment-account management UI,
- buyer-owned complete history page,
- reminders for unpaid orders and pending proof review,
- export security prerequisites when export is implemented,
- continued README tracking.

### P1

- in-app reminders,
- history filters,
- Excel export,
- multiple saved payment accounts,
- polished mobile navigation.

### P2

- local Qwen order parser,
- ambiguity warnings,
- optional grouped shopping summary.

## Blocked Work

No functional requirement is marked `Blocked`; unimplemented requirements are
`Not Started` or partially `In Progress`.

No FR is marked `Blocked`. The following remote deployment checks remain
unverified until the user links the exact hosted project and supplies its
public configuration:

- hosted Supabase project URL and anon key,
- explicit Supabase project link,
- remote migration, Auth, trigger, and RLS verification,
- Vercel project and deployment environment variables.

## Deferred Work

The PRD intentionally defers OCR, automatic bank verification, external
reminder channels, push notifications, voice ordering, AI recommendations,
multi-company support, native applications, advanced analytics, refunds,
multiple buyers, and real-time chat.

P1 and P2 functional requirements remain approved and `Not Started`; they have
not been silently removed or marked project-level deferred.

For the approved Phase 4 boundary specifically, reminder tables/generation,
complete history/search, Excel export, payment-account management UI, and AI
integration were intentionally not created.

## Known Issues

- The PRD scaffold lists `middleware.ts`; Next.js 16 uses `proxy.ts`. The
  current framework filename is used and documented.
- Local Auth, profile, and RLS acceptance passes; hosted Supabase application
  and migration verification remain unperformed.
- Workflow tables still expose no direct authenticated insert/update/delete
  grants. Core mutations use five narrow RPCs and payment mutations use five
  additional authenticated-only PostgreSQL functions.
- P1 `xlsx` and P2 `@huggingface/transformers` are intentionally not installed
  in Phase 4. Their latest packages introduced unused high-severity audit paths;
  they require a focused dependency and runtime review when their approved
  features begin.
- `npm audit --omit=dev` reports three findings in the production dependency
  graph: direct `next@16.2.11` is reported high through transitive
  `postcss` (moderate) and optional/transitive `sharp` (high). PostCSS is used
  by framework CSS/build tooling; Sharp is a potential production runtime path
  for image optimization; Next spans build tooling and the production server.
  npm's offered direct-package remediation is semver-major/potentially
  breaking, while patched Sharp `0.35.x` is outside Next's declared `^0.34.5`
  range. No unrelated dependency upgrade or forced audit fix was applied.
- npm 12 blocked dependency install scripts for `sharp` and `unrs-resolver`.
  The production build succeeds without approving them, so no install script
  was granted extra execution authority.
- The local Supabase stack binds development services for testing only and uses
  CLI-generated local credentials; these values are not committed.
- The private bucket and signed URL workflow are verified locally only. Hosted
  Storage configuration, policy behavior, URL delivery, and deployment remain
  unverified until the exact hosted Supabase project is linked.
- Image signatures are checked by the application server action. Storage and
  PostgreSQL independently enforce and bind declared MIME/size, but Supabase
  Storage does not inspect image magic bytes for a hostile authenticated caller
  that bypasses the application and spoofs an allowed `Content-Type`; deeper
  content inspection remains a production-hardening consideration.

## Security Status

### Implemented

- `.env`, `.env.local`, and derived environment files are ignored.
- Example environment files contain no secret values.
- The service-role key has no `NEXT_PUBLIC_` prefix.
- The service-role environment parser is isolated with `server-only`.
- No service-role/admin Supabase client is created or exported.
- Browser and SSR clients use only the public Supabase URL and anon key.
- Generated database types are applied to browser, server, and Proxy clients.
- Protected route checks use `supabase.auth.getClaims()`, not untrusted session
  data.
- Proxy is only session refresh and optimistic routing; the protected layout
  revalidates claims and PostgreSQL RLS enforces row access.
- Auth callback redirect destinations are restricted to internal paths.
- Confirmation emails use the validated application origin plus
  `/auth/callback`; local callback origins are explicitly allowlisted.
- Proxy redirects preserve complete refreshed-cookie attributes, including
  `HttpOnly`, `Secure`, `SameSite`, path, and lifetime values.
- Registration metadata contains only a Zod-validated display name.
- The profile trigger is `SECURITY DEFINER`, uses an empty `search_path`,
  strips control characters, validates length, and falls back to a safe email
  local part or `Pengguna`.
- Trigger functions are not executable directly by `public`, `anon`, or
  `authenticated`.
- All seven application tables have RLS enabled and no anonymous grants.
- Profile reads/updates and payment-account CRUD are owner-scoped.
- Session/order tables grant authenticated reads only where active/open or
  involved-user policies apply; direct mutation grants remain absent.
- Ten `SECURITY DEFINER` workflow/payment functions use empty `search_path`,
  derive identity from `auth.uid()`, and recheck ownership, role, status, and
  deadline as applicable.
- Payment snapshots are created atomically and have no authenticated update
  path.
- Account numbers are masked in general views; the full immutable snapshot is
  rendered only in the requester's dedicated payment instructions.
- Client update grants are column-scoped so profile IDs and payment-account
  ownership cannot be reassigned.
- Local JWT-authenticated integration tests verify anonymous denial, owner
  access, cross-user isolation, session snapshots, deadline locks, lifecycle
  transitions, requester/buyer/outsider mutations, totals, and participant
  history visibility.
- `payment-proofs` is private, capped at 5 MiB, and limited to JPEG/PNG/WebP.
- Storage insert/select/delete policies map prepared metadata to the requester
  and active objects to the requester or corresponding session buyer.
- Client and server validate proof MIME, size, and magic bytes; database and
  bucket controls independently enforce the allowed MIME/size envelope.
- Object names are generated from server-created UUIDs; uploaded filenames are
  never trusted.
- Proof activation rechecks stored object MIME/size metadata against the
  prepared row; a mismatch cannot enter the active workflow.
- Direct authenticated `payment_proofs` reads are revoked. General queries
  receive only a safe summary without `storage_path`.
- Proof display uses a 60-second signed URL created only after requester/buyer
  authorization; public URL retrieval fails in local acceptance.
- Requesters cannot confirm their own payment, and buyers cannot review proofs
  outside their sessions or their own requester order.
- Item changes that would alter an amount under review or already paid are
  blocked; unchanged-price delivery remains allowed.
- The application uses no service-role client for ordinary operations.
- No payment proof, proof URL, or bank detail is sent to AI or written to logs.
- Spreadsheet and AI data boundaries remain explicitly documented.

### Not yet implemented or remotely verified

- hosted-project migration/Auth/RLS acceptance,
- spreadsheet formula-injection protection,
- remote security verification.

## Database Status

- Supabase config: present and validated by the local CLI.
- Application migrations: seven timestamped migrations; clean local reset passed
  during implementation and is rerun in final verification.
- Enums: `session_status`, `order_status`, `item_status`, `payment_status`.
- Tables: exactly `profiles`, `payment_accounts`, `titip_sessions`,
  `session_participants`, `orders`, `order_items`, and `payment_proofs`.
- Profile trigger and timestamp functions: applied and integration-tested.
- RLS: enabled on every table; workflow/payment reads and ten mutation RPCs are
  applied and integration-tested.
- Storage bucket/policies: private `payment-proofs` bucket plus requester
  insert, involved-user select, and inactive-owner delete policies applied and
  integration-tested locally.
- Seed data: intentionally empty.
- Remote project linked: No.
- Remote migrations applied: No.
- Generated TypeScript database types: current with the local schema.

## AI Integration Status

AI is approved as P2 and is not implemented in Phase 4.

- `@huggingface/transformers` is not installed yet; it will be selected and
  audited when P2 AI implementation begins.
- No model is bundled or downloaded by the application.
- No prompt, Web Worker, parser, preview, or inference path exists.
- The approved browser-only data boundary is documented.
- Manual ordering is independently usable and remains the authoritative path.

## Local Development

### Frontend

Requirements:

- Node.js 20 or newer,
- npm,
- a Supabase project for authenticated routes.

```bash
cd FE
cp .env.example .env.local
npm install
npm run dev
```

On PowerShell, copy the environment file with:

```powershell
Copy-Item .env.example .env.local
```

Populate `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_ANON_KEY`. Keep `SUPABASE_SERVICE_ROLE_KEY` empty unless a
later narrowly scoped server-only operation requires it.

Verification:

```bash
npm run lint
npm run typecheck
npm test
npm run test:integration
npm run test:e2e
npm run build
npm run verify
```

`test:integration` requires a running local Supabase stack plus
`RUN_SUPABASE_INTEGRATION=1`, `NEXT_PUBLIC_SUPABASE_URL`, and
`NEXT_PUBLIC_SUPABASE_ANON_KEY`. It also requires
`SUPABASE_SERVICE_ROLE_KEY` only for administrative fixture seeding;
application CRUD never uses that key.
`test:e2e` requires the frontend dev server and Microsoft Edge (or an adjusted
Playwright browser configuration).

### Backend

Requirements:

- Supabase CLI,
- Docker-compatible local container runtime.

```bash
npx supabase@latest --workdir BE start
npx supabase@latest --workdir BE db reset
npx supabase@latest --workdir BE db lint --local
npx supabase@latest --workdir BE status
```

Do not run `db push` until the exact hosted Supabase project has been reviewed
and linked. The local stack can be stopped with
`npx supabase@latest --workdir BE stop`.

## Deployment

### Frontend — Vercel

- Root Directory: `FE`
- Framework Preset: Next.js
- Install Command: `npm install`
- Build Command: `npm run build`
- Required public variables:
  `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
  `NEXT_PUBLIC_APP_URL`

Do not expose a service-role key through a public variable.

### Backend — Supabase

To deploy the existing migrations:

1. link the exact hosted project,
2. apply reviewed migrations,
3. verify RLS for every application table,
4. configure and test Auth redirect URLs,
5. configure Vercel environment variables,
6. deploy `FE/`.

No hosted backend deployment has occurred.

## Latest Update

**2026-07-23 — Phase 4 secure payment workflow**

- Added a private 5 MiB JPEG/PNG/WebP proof bucket and requester/buyer Storage
  policies.
- Added generated proof paths, layered file validation, safe proof summaries,
  and authorized 60-second signed URLs.
- Added requester submission/replacement and buyer review with explicit
  `PROOF_SUBMITTED`, `PROOF_REJECTED`, and `PAID` transitions and timestamps.
- Added responsive payment instructions, proof controls, and buyer
  reconciliation totals/counts.
- Proved requester/buyer/unrelated-user access, non-public URLs, expiry,
  replacement deactivation, self-review denial, and reconciliation locally.
- Kept reminders, complete history/search, export, AI, and unrelated dependency
  upgrades outside the Phase 4 boundary.

Exact FR status changes:

- `FR-PAYMENT-001`: `In Progress` → `Done`
- `FR-PAYMENT-002`: `In Progress` → `Done`
- `FR-PAYMENT-003`: `Not Started` → `Done`
- `FR-PAYMENT-004`: `In Progress` → `Done`
- `FR-PAYMENT-005`: `Not Started` → `Done`
- `FR-PAYMENT-006`: `Not Started` → `Done`
- `FR-PAYMENT-007`: `In Progress` → `Done`
- `FR-HISTORY-004`: `Not Started` → `Done`
- `FR-HISTORY-005`: `Not Started` → `Done`
- `FR-AI-006`: `Not Started` → `In Progress` (Phase 3 audit correction:
  independent manual ordering exists; future AI coexistence remains unverified)

The remaining P0 application work is payment-account management UI, reminder
workflows, buyer complete-history access, export safety prerequisites, and
continued documentation/status maintenance. No functional requirement is
blocked, but hosted Supabase and Vercel behavior remains unverified.
