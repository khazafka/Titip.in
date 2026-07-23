# TitipTin

## Project Overview

TitipTin is an approved responsive workplace web application for coordinating
informal food and drink purchasing requests. A buyer opens a temporary session,
requesters submit structured items, the buyer records purchase and delivery
results, and participants reconcile payment through private proof submission.

`TITIPTIN_FULL_UPDATED_PRD.md` defines the required target state. This README
is the living record of the state that actually exists.

Current phase: **Phase 1 — Scaffold and documentation**.

The repository currently provides a runnable frontend foundation, Supabase SSR
client boundaries, a protected-route shell, backend configuration and security
documentation, and requirement-level status tracking. It does not provide a
usable titip workflow yet.

## Repository Structure

```text
.
├── README.md
├── TITIPTIN_FULL_UPDATED_PRD.md
├── docs/
│   └── superpowers/plans/
├── FE/
│   ├── src/app/                 # Next.js App Router shell and auth boundary
│   ├── src/lib/                 # Environment, auth, and Supabase utilities
│   ├── public/models/           # AI model policy; no model committed
│   ├── package.json
│   └── .env.example
└── BE/
    ├── supabase/
    │   ├── config.toml
    │   ├── migrations/          # Roadmap only; no schema migration yet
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
`Deferred`, and `Removed`. No functional requirement is `Done` in Phase 1.

| ID | Requirement | Priority | Status | Notes |
|---|---|---:|---|---|
| FR-AUTH-001 | Register with email and password | P0 | Not Started | No registration UI or Supabase Auth action exists. |
| FR-AUTH-002 | Log in and log out | P0 | Not Started | No login/logout UI or action exists. |
| FR-AUTH-003 | Protect all non-authentication application pages | P0 | In Progress | Completed: `proxy.ts` and the protected layout verify Supabase claims for `/dashboard`. Remaining: authentication pages, complete protected route tree, configured Supabase project, loading/error behavior, and authorization tests. |
| FR-PROFILE-001 | Maintain one profile per authenticated user | P0 | Not Started | No profile table, trigger, policy, or UI exists. |
| FR-PROFILE-002 | Update display name | P1 | Not Started | No profile UI or data mutation exists. |
| FR-PROFILE-003 | Manage optional payment accounts | P0 | Not Started | No table, RLS policy, validation, or UI exists. |
| FR-SESSION-001 | Create a titip session | P0 | Not Started | No session schema, policy, validation, or UI exists. |
| FR-SESSION-002 | Store destination, deadline, buyer, status, and account snapshot | P0 | Not Started | Target fields are documented only. |
| FR-SESSION-003 | Support description and estimated departure time | P1 | Not Started | Target fields are documented only. |
| FR-SESSION-004 | List active open sessions | P0 | Not Started | No session query or list UI exists. |
| FR-SESSION-005 | Restrict lifecycle actions to the buyer | P0 | Not Started | No session transition functions or RLS exist. |
| FR-SESSION-006 | Reject order mutations after deadline | P0 | Not Started | No database or server deadline enforcement exists. |
| FR-SESSION-007 | Preserve completed and cancelled sessions | P0 | Not Started | No persistence exists. |
| FR-ORDER-001 | Create one multi-item order per requester/session | P0 | Not Started | No order schema, form, or mutation exists. |
| FR-ORDER-002 | Require item name and quantity | P0 | Not Started | No order validation exists. |
| FR-ORDER-003 | Support notes and estimated unit price | P1 | Not Started | No order item fields or UI exists. |
| FR-ORDER-004 | Edit own order while the session is open | P0 | Not Started | No mutation or ownership enforcement exists. |
| FR-ORDER-005 | Cancel own order while the session is open | P0 | Not Started | No mutation or ownership enforcement exists. |
| FR-ORDER-006 | Let the buyer view non-cancelled orders | P0 | Not Started | No query or buyer UI exists. |
| FR-ORDER-007 | Let the buyer update purchase status | P0 | Not Started | No status mutation or authorization exists. |
| FR-ORDER-008 | Let the buyer enter final unit prices | P0 | Not Started | No price mutation or authorization exists. |
| FR-ORDER-009 | Calculate final line and requester totals | P0 | Not Started | No validated calculation exists. |
| FR-ORDER-010 | Let the buyer mark purchased items delivered | P0 | Not Started | No delivery mutation or authorization exists. |
| FR-PAYMENT-ACCOUNT-001 | Save one or more payment accounts | P0 | Not Started | No account persistence or owner-only policy exists. |
| FR-PAYMENT-ACCOUNT-002 | Select saved or session-specific account | P0 | Not Started | No session form or account query exists. |
| FR-PAYMENT-ACCOUNT-003 | Snapshot selected account into the session | P0 | Not Started | No immutable snapshot behavior exists. |
| FR-PAYMENT-ACCOUNT-004 | Mask account numbers outside payment instructions | P0 | Not Started | Security rule is documented; no product display exists. |
| FR-PAYMENT-001 | Upload one active proof image per order | P0 | Not Started | No upload UI, Storage operation, or metadata table exists. |
| FR-PAYMENT-002 | Accept JPG/JPEG/PNG/WebP up to 5 MB | P0 | Not Started | Limits are documented; no client/server validation exists. |
| FR-PAYMENT-003 | Store proof in a private Supabase bucket | P0 | Not Started | Bucket and Storage policies do not exist. |
| FR-PAYMENT-004 | Restrict proof access to requester and buyer | P0 | Not Started | No record RLS, object policy, or signed-URL authorization exists. |
| FR-PAYMENT-005 | Let the buyer confirm or reject proof | P0 | Not Started | No verification workflow exists. |
| FR-PAYMENT-006 | Replace rejected proof | P1 | Not Started | No rejection or replacement workflow exists. |
| FR-PAYMENT-007 | Store proof lifecycle timestamps | P0 | Not Started | No payment proof schema exists. |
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
| FR-AI-001 | Parse informal Indonesian order text | P2 | Not Started | AI implementation is excluded from Phase 1. |
| FR-AI-002 | Return items and ambiguity warnings | P2 | Not Started | AI implementation is excluded from Phase 1. |
| FR-AI-003 | Validate AI output with Zod | P0 when AI is implemented | Not Started | Boundary is documented; no AI output exists. |
| FR-AI-004 | Use editable preview and never auto-submit | P0 when AI is implemented | Not Started | Boundary is documented; no preview exists. |
| FR-AI-005 | Run Transformers.js and ONNX client-side | P2 | Not Started | Dependency is installed; no model or inference code exists. |
| FR-AI-006 | Preserve independent manual order entry | P0 | Not Started | No order-entry form exists. |
| FR-AI-007 | Keep raw list authoritative over AI summary | P2 | Not Started | Boundary is documented; no summary exists. |
| FR-DOC-001 | Maintain root README after meaningful updates | P0 | In Progress | Completed: README created for Phase 1. Remaining: update it after every later meaningful change. |
| FR-DOC-002 | Track every approved FR and status | P0 | In Progress | Completed: all 62 PRD FRs are present. Remaining: keep statuses and notes synchronized as implementation proceeds. |
| FR-DOC-003 | List completed, remaining, blocked, known, and deferred work | P0 | In Progress | Completed: required status sections exist. Remaining: maintain them throughout the project. |
| FR-DOC-004 | Do not mark an FR Done before its definition of done | P0 | In Progress | Completed: no partial or scaffold-only feature is marked Done. Remaining: enforce the rule for every future phase. |

## Completed Work

The following Phase 1 foundation exists:

- approved `FE/` and `BE/` root separation,
- dedicated `phase-1-scaffold` Git branch,
- current implementation plan,
- npm lockfile and Phase 1 frontend dependencies,
- Next.js 16 App Router application shell,
- strict TypeScript, ESLint, Tailwind CSS, and package scripts,
- Vitest/Testing Library setup and initial behavior/security-boundary tests,
- responsive Indonesian landing shell,
- Zod-validated public environment boundary,
- server-only service-role environment boundary with no admin client,
- Supabase browser and server SSR client factories using the anon key,
- Next.js 16 Proxy session refresh and protected dashboard boundary using
  validated Supabase claims,
- auth callback with internal-path redirect validation,
- Supabase local configuration,
- migration and database-function roadmaps,
- RLS, private Storage, data-model, AI-boundary, and deployment documentation,
- empty seed policy with no fake application records,
- frontend and backend environment examples with no populated secret.

No product FR is complete yet.

## Verification Status

Phase 1 verification on 2026-07-23:

| Check | Result |
|---|---|
| `npm install` | Passed; lockfile generated |
| `npm run lint` | Passed |
| `npm run typecheck` | Passed with strict TypeScript |
| `npm test` | Passed: 4 test files, 10 tests |
| `npm run build` | Passed; `/`, `/auth/callback`, and `/dashboard` built |
| `npm run verify` | Passed; lint, typecheck, tests, and build completed in sequence |
| Local `GET /` | HTTP 200 with expected TitipTin Phase 1 content |
| Responsive shell | Visually checked at 320 px, 768 px, and 1440 px; content remains readable without horizontal overflow |
| PRD/README FR comparison | Passed: 62 PRD IDs and 62 README IDs, no differences |
| Supabase local status | Not running; config parsed, then CLI reported no local database container |
| `npm audit --omit=dev` | Attention required: 1 moderate and 2 high transitive production findings |

## Remaining Work

### P0

- Supabase Auth registration, login, logout, and complete route protection,
- profile persistence,
- RLS foundation,
- session creation and active-session list,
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

The following integration and deployment checks cannot run until external
configuration exists:

- hosted Supabase project URL and anon key,
- explicit Supabase project link,
- local Docker-compatible runtime for a full Supabase stack,
- remote migration, Auth, RLS, and Storage verification,
- Vercel project and deployment environment variables.

## Deferred Work

The PRD intentionally defers OCR, automatic bank verification, external
reminder channels, push notifications, voice ordering, AI recommendations,
multi-company support, native applications, advanced analytics, refunds,
multiple buyers, and real-time chat.

P1 and P2 functional requirements remain approved and `Not Started`; they have
not been silently removed or marked project-level deferred.

## Known Issues

- The attached instruction names `TITIPTIN_PRD.md`, while the repository
  contains only `TITIPTIN_FULL_UPDATED_PRD.md`. The existing approved document
  is preserved as the sole source of truth to avoid two competing PRDs.
- The PRD scaffold lists `middleware.ts`; Next.js 16 uses `proxy.ts`. The
  current framework filename is used and documented.
- Authentication infrastructure is not yet usable end to end because login and
  registration pages are Phase 2 work and Supabase credentials are absent.
- No database schema, RLS policy, private bucket, or remote migration exists.
- P1 `xlsx` and P2 `@huggingface/transformers` are intentionally not installed
  in Phase 1. Their latest packages introduced unused high-severity audit paths;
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
- `npx supabase@latest --workdir BE status` parses the project configuration
  but exits because the local `supabase_db_titiptin` container has not been
  started. No hosted project or local schema was claimed as available.

## Security Status

### Implemented foundation

- `.env`, `.env.local`, and derived environment files are ignored.
- Example environment files contain no secret values.
- The service-role key has no `NEXT_PUBLIC_` prefix.
- The service-role environment parser is isolated with `server-only`.
- No service-role/admin Supabase client is created or exported.
- Browser and SSR clients use only the public Supabase URL and anon key.
- Protected route checks use `supabase.auth.getClaims()`, not untrusted session
  data.
- Auth callback redirect destinations are restricted to internal paths.
- Public payment-proof URLs are neither implemented nor documented as valid.
- Private bucket, upload, signed-URL, bank-account, spreadsheet, and AI data
  boundaries are explicitly documented.
- AI and payment-proof code are absent, preventing accidental sensitive-data
  processing in this phase.

### Not yet implemented or verified

- PostgreSQL RLS on every application table,
- ownership and participant authorization policies,
- private `payment-proofs` bucket and object policies,
- file MIME/size/content validation,
- short-lived signed proof URLs,
- server-controlled financial mutations,
- account masking in real product views,
- spreadsheet formula-injection protection,
- end-to-end authentication and authorization tests,
- remote security verification.

## Database Status

- Supabase config: present for local tooling.
- Application migrations: Not Started.
- Application tables and enums: Not Started.
- Profile trigger and database functions: Not Started.
- RLS policies: Not Started.
- Storage bucket/policies: Not Started.
- Seed data: intentionally empty.
- Remote project linked: No.
- Remote migrations applied: No.
- Generated TypeScript database types: Not Started.

## AI Integration Status

AI is approved as P2 and is not implemented in Phase 1.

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
npm run build
npm run verify
```

### Backend

Requirements:

- Supabase CLI,
- Docker-compatible local container runtime.

```bash
npx supabase@latest --workdir BE start
npx supabase@latest --workdir BE status
```

The backend currently has no schema migration to apply.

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

After actual migrations exist:

1. link the exact hosted project,
2. apply reviewed migrations,
3. verify RLS for every application table,
4. create and verify the private `payment-proofs` bucket,
5. apply Storage policies,
6. configure Auth redirect URLs,
7. generate TypeScript database types,
8. configure Vercel environment variables,
9. deploy `FE/`.

No hosted backend deployment has occurred.

## Latest Update

**2026-07-23 — Phase 1 scaffold**

- Established `FE/` and `BE/` project boundaries.
- Added the runnable frontend shell and strict verification toolchain.
- Added Supabase SSR environment, client, Proxy, callback, and protected-layout
  infrastructure without claiming complete authentication.
- Added local backend configuration and honest migration/security roadmaps.
- Added all 62 functional requirements with current statuses.
- Preserved the existing approved PRD without renaming or duplicating it.
