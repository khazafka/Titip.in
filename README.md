# TitipTin

## Project Overview

TitipTin is an approved responsive workplace web application for coordinating
informal food and drink purchasing requests. A buyer opens a temporary session,
requesters submit structured items, the buyer records purchase and delivery
results, and participants reconcile payment through private proof submission.

`TITIPTIN_PRD.md` defines the required target state. This README
is the living record of the state that actually exists.

Current phase: **Phase 2 — Database and authentication**.

The repository now provides a real Supabase-backed authentication flow, secure
profile creation, protected routing, typed browser/server clients, the approved
core schema, and initial least-privilege RLS. It does not yet provide a usable
titip-session, order, payment-proof upload, reminder, export, or AI workflow.

## Repository Structure

```text
.
├── README.md
├── TITIPTIN_PRD.md
├── docs/
│   └── superpowers/plans/
├── FE/
│   ├── e2e/                     # Real browser/Supabase auth acceptance test
│   ├── src/app/                 # Landing, auth, and protected dashboard routes
│   ├── src/features/            # Auth actions, validation, and profile loading
│   ├── src/lib/                 # Environment, routing, and typed Supabase clients
│   ├── public/models/           # AI model policy; no model committed
│   ├── package.json
│   └── .env.example
└── BE/
    ├── supabase/
    │   ├── config.toml
    │   ├── migrations/          # Timestamped Phase 2 schema, trigger, and RLS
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
| FR-SESSION-001 | Create a titip session | P0 | In Progress | Completed: constrained `titip_sessions` table. Remaining: authorized insert/update policies, validation, action, and UI in Phase 3; mutation is intentionally denied now. |
| FR-SESSION-002 | Store destination, deadline, buyer, status, and account snapshot | P0 | In Progress | Required columns, enum defaults, constraints, and timestamps exist. Remaining: authenticated creation flow and acceptance verification. |
| FR-SESSION-003 | Support description and estimated departure time | P1 | Not Started | Columns exist as part of the approved core schema, but no P1 product behavior was implemented. |
| FR-SESSION-004 | List active open sessions | P0 | Not Started | No session query or list UI exists. |
| FR-SESSION-005 | Restrict lifecycle actions to the buyer | P0 | In Progress | Buyer-owned reads are enforced; all mutations remain denied. Explicit state-transition authorization is deferred to the Phase 3 workflow. |
| FR-SESSION-006 | Reject order mutations after deadline | P0 | Not Started | No database or server deadline enforcement exists. |
| FR-SESSION-007 | Preserve completed and cancelled sessions | P0 | Not Started | No persistence exists. |
| FR-ORDER-001 | Create one multi-item order per requester/session | P0 | In Progress | The order/item tables and unique requester/session constraint exist. Authenticated mutation, form, and acceptance work remain. |
| FR-ORDER-002 | Require item name and quantity | P0 | In Progress | Database constraints require trimmed item names and quantity 1–20. Zod/form validation and user-flow acceptance remain. |
| FR-ORDER-003 | Support notes and estimated unit price | P1 | Not Started | No order item fields or UI exists. |
| FR-ORDER-004 | Edit own order while the session is open | P0 | Not Started | No mutation or ownership enforcement exists. |
| FR-ORDER-005 | Cancel own order while the session is open | P0 | Not Started | No mutation or ownership enforcement exists. |
| FR-ORDER-006 | Let the buyer view non-cancelled orders | P0 | In Progress | Initial RLS lets a buyer read orders in owned sessions; status-filtered query and buyer UI remain. |
| FR-ORDER-007 | Let the buyer update purchase status | P0 | Not Started | No status mutation or authorization exists. |
| FR-ORDER-008 | Let the buyer enter final unit prices | P0 | Not Started | No price mutation or authorization exists. |
| FR-ORDER-009 | Calculate final line and requester totals | P0 | Not Started | No validated calculation exists. |
| FR-ORDER-010 | Let the buyer mark purchased items delivered | P0 | Not Started | No delivery mutation or authorization exists. |
| FR-PAYMENT-ACCOUNT-001 | Save one or more payment accounts | P0 | In Progress | Constrained persistence and owner-only CRUD RLS pass local cross-user tests. Management UI, validation, and masking remain. |
| FR-PAYMENT-ACCOUNT-002 | Select saved or session-specific account | P0 | Not Started | No session form or account query exists. |
| FR-PAYMENT-ACCOUNT-003 | Snapshot selected account into the session | P0 | In Progress | Snapshot columns exist. Selection, authorized creation, and immutability workflow rules remain for Phase 3. |
| FR-PAYMENT-ACCOUNT-004 | Mask account numbers outside payment instructions | P0 | Not Started | Security rule is documented; no product display exists. |
| FR-PAYMENT-001 | Upload one active proof image per order | P0 | In Progress | Metadata table and one-active-proof index exist. Private Storage, upload action/UI, and replacement workflow are explicitly deferred. |
| FR-PAYMENT-002 | Accept JPG/JPEG/PNG/WebP up to 5 MB | P0 | In Progress | Database metadata constraints enforce JPEG/PNG/WebP and 5 MiB. Client/server content validation and real upload acceptance remain. |
| FR-PAYMENT-003 | Store proof in a private Supabase bucket | P0 | Not Started | Bucket and Storage policies do not exist. |
| FR-PAYMENT-004 | Restrict proof access to requester and buyer | P0 | In Progress | Initial record RLS limits reads to uploader, requester, or owning buyer. Private-object policy and signed URL authorization remain deferred. |
| FR-PAYMENT-005 | Let the buyer confirm or reject proof | P0 | Not Started | No verification workflow exists. |
| FR-PAYMENT-006 | Replace rejected proof | P1 | Not Started | No rejection or replacement workflow exists. |
| FR-PAYMENT-007 | Store proof lifecycle timestamps | P0 | In Progress | Metadata columns for submission, rejection, and verification exist; lifecycle actions and acceptance remain. |
| FR-REMINDER-001 | Remind requesters of delivered unpaid orders | P0 | Not Started | No reminder derivation or UI exists. |
| FR-REMINDER-002 | Remind buyers of pending proof review | P0 | Not Started | No reminder derivation or UI exists. |
| FR-REMINDER-003 | Remind requesters when proof is rejected | P1 | Not Started | No reminder derivation or UI exists. |
| FR-REMINDER-004 | Remind requesters when final prices are available | P1 | Not Started | No reminder derivation or UI exists. |
| FR-REMINDER-005 | Support read/unread reminder state | P1 | Not Started | No reminder schema or mutation exists. |
| FR-REMINDER-006 | Avoid duplicate active reminders | P1 | Not Started | No deduplication constraint or function exists. |
| FR-HISTORY-001 | Preserve completed and cancelled records | P0 | Not Started | No session persistence exists. |
| FR-HISTORY-002 | Show buyers complete owned-session history | P0 | Not Started | No history query, policy, or UI exists. |
| FR-HISTORY-003 | Show requesters joined-session history | P1 | Not Started | No history query, policy, or UI exists. |
| FR-HISTORY-004 | Show purchased, paid, and outstanding totals | P0 | Not Started | No reconciliation calculation exists. |
| FR-HISTORY-005 | Identify payment-state counts and requesters | P0 | Not Started | No reconciliation query or UI exists. |
| FR-HISTORY-006 | Search and filter history | P1 | Not Started | No history UI exists. |
| FR-EXPORT-001 | Export an owned session as XLSX | P1 | Not Started | No endpoint or generator exists. |
| FR-EXPORT-002 | Include three required workbook sheets | P1 | Not Started | No workbook generator exists. |
| FR-EXPORT-003 | Exclude proof data and full account numbers | P0 | Not Started | Restriction is documented; no export exists to verify. |
| FR-EXPORT-004 | Verify buyer ownership before export | P0 | Not Started | No export authorization exists. |
| FR-EXPORT-005 | Neutralize spreadsheet formula injection | P0 | Not Started | No spreadsheet sanitizer exists. |
| FR-AI-001 | Parse informal Indonesian order text | P2 | Not Started | AI implementation is excluded from the approved Phase 2 boundary. |
| FR-AI-002 | Return items and ambiguity warnings | P2 | Not Started | AI implementation is excluded from the approved Phase 2 boundary. |
| FR-AI-003 | Validate AI output with Zod | P0 when AI is implemented | Not Started | Boundary is documented; no AI output exists. |
| FR-AI-004 | Use editable preview and never auto-submit | P0 when AI is implemented | Not Started | Boundary is documented; no preview exists. |
| FR-AI-005 | Run Transformers.js and ONNX client-side | P2 | Not Started | Dependency is installed; no model or inference code exists. |
| FR-AI-006 | Preserve independent manual order entry | P0 | Not Started | No order-entry form exists. |
| FR-AI-007 | Keep raw list authoritative over AI summary | P2 | Not Started | Boundary is documented; no summary exists. |
| FR-DOC-001 | Maintain root README after meaningful updates | P0 | In Progress | Completed: README created and updated through Phase 2. Remaining: update it after every later meaningful change. |
| FR-DOC-002 | Track every approved FR and status | P0 | In Progress | Completed: all 62 PRD FRs are present. Remaining: keep statuses and notes synchronized as implementation proceeds. |
| FR-DOC-003 | List completed, remaining, blocked, known, and deferred work | P0 | In Progress | Completed: required status sections exist. Remaining: maintain them throughout the project. |
| FR-DOC-004 | Do not mark an FR Done before its definition of done | P0 | In Progress | Completed: no partial or scaffold-only feature is marked Done. Remaining: enforce the rule for every future phase. |

## Completed Work

Phase 2 adds the following to the verified Phase 1 scaffold:

- four timestamped, clean-reset-compatible Supabase migrations,
- four approved status enums and exactly seven approved application tables,
- generated TypeScript database types from the local database,
- secure `auth.users` profile creation and shared `updated_at` triggers,
- RLS enabled on all seven tables,
- owner-only profile and payment-account policies,
- narrowly scoped involved-user read policies for future workflow records,
- no authenticated mutation grants for unfinished session/order/proof flows,
- responsive `/register` and `/login` pages,
- server actions using Supabase Auth through the anon-key SSR client,
- Zod validation and stable Indonesian error messages,
- login, registration, logout, confirmation, loading, and error states,
- all-route Proxy session refresh plus protected-layout claim validation,
- authenticated profile loading on `/dashboard`,
- real local Supabase integration coverage for triggers and RLS,
- real Edge browser acceptance for registration → profile → logout → protected
  redirect → login.

### Changed files

Database:

- `BE/supabase/migrations/20260723131000_extensions_and_status_enums.sql`
- `BE/supabase/migrations/20260723131100_core_schema.sql`
- `BE/supabase/migrations/20260723131200_profile_and_updated_at_triggers.sql`
- `BE/supabase/migrations/20260723131300_initial_rls_policies.sql`

Frontend application:

- `FE/src/app/(auth)/**`
- `FE/src/app/(protected)/**`
- `FE/src/app/auth/callback/route.ts`
- `FE/src/app/page.tsx`, `FE/src/app/globals.css`
- `FE/src/components/auth/**`
- `FE/src/features/auth/**`, `FE/src/features/profile/**`
- `FE/src/lib/auth/**`, `FE/src/lib/supabase/**`
- `FE/proxy.ts`

Tests and tooling:

- `FE/src/test/migrations.test.ts`
- `FE/src/test/supabase.integration.test.ts`
- `FE/e2e/auth.spec.ts`
- `FE/playwright.config.ts`
- `FE/vitest.config.ts`, `FE/src/test/setup.ts`
- `FE/package.json`, `FE/package-lock.json`, `.gitignore`

Documentation:

- `README.md`
- `BE/README.md`, `BE/docs/data-model.md`, `BE/docs/erd.md`
- `BE/docs/rls-matrix.md`, `BE/docs/deployment.md`
- `BE/supabase/migrations/README.md`, `FE/README.md`
- `TITIPTIN_PRD.md` is the sole, unchanged-content authoritative PRD; stale
  references to its former filename were removed.

## Verification Status

Phase 2 verification on 2026-07-23:

| Check | Result |
|---|---|
| `npm ci` | Passed in the isolated worktree |
| `npm run lint` | Passed |
| `npm run typecheck` | Passed with strict TypeScript |
| `npm test` | Passed: 12 files and 52 unit/contract tests; the opt-in integration file is skipped in the unit run |
| `npm run test:integration` | Passed: 1 real local Supabase trigger/RLS scenario |
| `npm run test:e2e` | Passed: 1 real Edge/Supabase auth and profile scenario |
| `npm run build` | Passed; `/`, `/auth/callback`, `/dashboard`, `/login`, and `/register` built |
| `supabase db reset --local` | Passed; all four timestamped migrations applied from an empty database |
| `supabase db lint --local` | Passed with no schema errors |
| Anonymous `GET /dashboard` | HTTP 307 to `/login?next=/dashboard` |
| Responsive auth UI | Exact Playwright viewports visually checked at 320×900, 768×1024, and 1440×1000; no clipping or horizontal overflow |
| PRD/README FR comparison | Passed: 62 PRD IDs and 62 README IDs, no differences |
| Local Supabase | Started successfully with Docker and used for migration, Auth, trigger, RLS, and browser tests |
| `npm audit` | Attention required: 1 moderate and 2 high dependency findings; no forced breaking upgrade applied |

## Remaining Work

### P0

- payment-account management UI and masking,
- session creation and active-session list (the next incomplete P0 phase),
- order submission, editing, and cancellation,
- buyer session and item management,
- final prices and delivery status,
- payment-account snapshots,
- private payment-proof upload and confirmation,
- history and reconciliation,
- responsive core product UI,
- continued README tracking.

### P1

- proof rejection and resubmission,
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

For the approved Phase 2 boundary specifically, reminder tables and generation,
the private Storage bucket and Storage policies, Excel export, AI integration,
and every other P1/P2 feature were intentionally not created.

## Known Issues

- The PRD scaffold lists `middleware.ts`; Next.js 16 uses `proxy.ts`. The
  current framework filename is used and documented.
- Local Auth, profile, and RLS acceptance passes; hosted Supabase application
  and migration verification remain unperformed.
- No private Storage bucket or Storage policy exists by explicit Phase 2
  instruction. The `payment_proofs` table stores metadata only.
- Session, participant, order, item, and proof tables intentionally expose no
  authenticated mutations yet. Phase 3 must add workflow-specific policies,
  not permissive placeholders.
- P1 `xlsx` and P2 `@huggingface/transformers` are intentionally not installed
  in Phase 2. Their latest packages introduced unused high-severity audit paths;
  they require a focused dependency and runtime review when their approved
  features begin.
- `npm audit --omit=dev` reports three production findings: one moderate
  PostCSS advisory and two high findings represented by the Next.js/Sharp
  dependency path. Next.js `16.2.11` is current and its declared Sharp range is
  `^0.34.5`; the patched Sharp `0.35.x` line is outside that compatibility
  range, so npm offers no non-breaking remediation.
- npm 12 blocked dependency install scripts for `sharp` and `unrs-resolver`.
  The production build succeeds without approving them, so no install script
  was granted extra execution authority.
- The local Supabase stack binds development services for testing only and uses
  CLI-generated local credentials; these values are not committed.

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
- Unfinished workflow tables grant authenticated users read only where an
  involved-user policy exists; mutation grants and policies are absent.
- Client update grants are column-scoped so profile IDs and payment-account
  ownership cannot be reassigned.
- Local JWT-authenticated integration tests verify anonymous denial, owner
  access, cross-user isolation, invalid-metadata fallback, denied premature
  session mutation, and requester/buyer/outsider item-read behavior.
- Public payment-proof URLs are neither implemented nor documented as valid.
- Private bucket, upload, signed-URL, bank-account, spreadsheet, and AI data
  boundaries are explicitly documented.
- AI and payment-proof code are absent, preventing accidental sensitive-data
  processing in this phase.

### Not yet implemented or remotely verified

- hosted-project migration/Auth/RLS acceptance,
- workflow-specific session/order mutation policies,
- private `payment-proofs` bucket and object policies,
- file MIME/size/content validation,
- short-lived signed proof URLs,
- server-controlled financial mutations,
- account masking in real product views,
- spreadsheet formula-injection protection,
- remote security verification.

## Database Status

- Supabase config: present and validated by the local CLI.
- Application migrations: four timestamped migrations; clean local reset passed.
- Enums: `session_status`, `order_status`, `item_status`, `payment_status`.
- Tables: exactly `profiles`, `payment_accounts`, `titip_sessions`,
  `session_participants`, `orders`, `order_items`, and `payment_proofs`.
- Profile trigger and timestamp functions: applied and integration-tested.
- RLS: enabled on every table; initial policies applied and integration-tested.
- Storage bucket/policies: Not Started.
- Seed data: intentionally empty.
- Remote project linked: No.
- Remote migrations applied: No.
- Generated TypeScript database types: current with the local schema.

## AI Integration Status

AI is approved as P2 and is not implemented in Phase 2.

- `@huggingface/transformers` is not installed yet; it will be selected and
  audited when P2 AI implementation begins.
- No model is bundled or downloaded by the application.
- No prompt, Web Worker, parser, preview, or inference path exists.
- The approved browser-only data boundary is documented.
- Manual ordering must be implemented before AI and remain independently
  usable.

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

**2026-07-23 — Phase 2 database and authentication**

- Added exactly four approved enums and seven approved core tables.
- Added secure profile and timestamp triggers plus least-privilege RLS.
- Added real registration, login, logout, protected routing, and profile loading.
- Added validation, pending/success/error states, generated database types, and
  responsive auth pages.
- Proved the migrations with a clean local reset and schema lint.
- Proved Auth/profile/RLS with local integration and Edge browser acceptance.
- Kept reminder generation, Storage, export, AI, and all other P1/P2 work out of
  the Phase 2 implementation.

Exact FR status changes:

- `FR-AUTH-001`: `Not Started` → `Done`
- `FR-AUTH-002`: `Not Started` → `Done`
- `FR-AUTH-003`: `In Progress` → `Done`
- `FR-PROFILE-001`: `Not Started` → `Done`
- `FR-PROFILE-003`: `Not Started` → `In Progress`
- `FR-SESSION-001`: `Not Started` → `In Progress`
- `FR-SESSION-002`: `Not Started` → `In Progress`
- `FR-SESSION-005`: `Not Started` → `In Progress`
- `FR-ORDER-001`: `Not Started` → `In Progress`
- `FR-ORDER-002`: `Not Started` → `In Progress`
- `FR-ORDER-006`: `Not Started` → `In Progress`
- `FR-PAYMENT-ACCOUNT-001`: `Not Started` → `In Progress`
- `FR-PAYMENT-ACCOUNT-003`: `Not Started` → `In Progress`
- `FR-PAYMENT-001`: `Not Started` → `In Progress`
- `FR-PAYMENT-002`: `Not Started` → `In Progress`
- `FR-PAYMENT-004`: `Not Started` → `In Progress`
- `FR-PAYMENT-007`: `Not Started` → `In Progress`

The next incomplete P0 phase is Phase 3: authorized session creation and active
session listing, followed by requester order submission/edit/cancellation and
buyer workflow management.
