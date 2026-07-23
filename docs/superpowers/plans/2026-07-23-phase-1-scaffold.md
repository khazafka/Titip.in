# TITIPTIN Phase 1 Scaffold Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create a verified, non-destructive `FE/` and `BE/` foundation plus an accurate root implementation-status README aligned with the approved PRD.

**Architecture:** The repository remains a monorepo-style project with a Vercel-deployed Next.js App Router application in `FE/` and Supabase migrations, policies, functions, and operational documentation in `BE/`. Phase 1 creates only runnable infrastructure and honest status tracking; feature behavior remains for later phases.

**Tech Stack:** Next.js 16 App Router, React 19, strict TypeScript, Tailwind CSS, ESLint, npm, Supabase Auth/PostgreSQL/Storage/RLS.

## Global Constraints

- `TITIPTIN_FULL_UPDATED_PRD.md` is the sole PRD currently present and is treated as authoritative.
- Approved root structure is `FE/` for the Next.js application and `BE/` for Supabase assets.
- The Next.js application may use server actions and route handlers; no separate custom backend server is allowed.
- Supabase service-role credentials must never be exposed through a `NEXT_PUBLIC_` variable or browser module.
- Payment-proof storage must remain private; no storage implementation is included in Phase 1.
- AI, Excel export, reminders, and payment-proof workflows are excluded from Phase 1 implementation.
- Root `README.md` must reflect the real state after this phase.

---

### Task 1: Repository guardrails and status tracker

**Files:**
- Create: `.gitignore`
- Create: `README.md`

**Interfaces:**
- Consumes: all functional requirements and status rules in `TITIPTIN_FULL_UPDATED_PRD.md`
- Produces: repository-wide ignore rules and the authoritative current-state tracker

- [x] **Step 1: Verify the repository baseline**

Run:

```powershell
git status --short --branch
rg --files
```

Expected: an uncommitted PRD is the only project file and the repository has no commits.

- [x] **Step 2: Create repository guardrails**

Create `.gitignore` covering dependency trees, Next.js build output, local environment files, Supabase local runtime state, coverage, editor files, and local worktrees while preserving committed `.env.example` files.

- [x] **Step 3: Create the living README**

Create `README.md` with:

- project overview and approved architecture,
- full in-scope and out-of-scope lists,
- every PRD functional requirement with an allowed status,
- completed, remaining, blocked, deferred, and known-issue sections,
- security, database, AI, setup, and deployment status,
- a dated latest-update entry.

- [x] **Step 4: Validate README coverage**

Run:

```powershell
$prdIds = Select-String -Path TITIPTIN_FULL_UPDATED_PRD.md -Pattern '^### (FR-[A-Z0-9-]+)$' |
  ForEach-Object { $_.Matches[0].Groups[1].Value }
$readmeIds = Select-String -Path README.md -Pattern '\| (FR-[A-Z0-9-]+) \|' |
  ForEach-Object { $_.Matches[0].Groups[1].Value }
Compare-Object $prdIds $readmeIds
```

Expected: no differences.

### Task 2: Runnable frontend foundation

**Files:**
- Create: `FE/package.json`
- Create: `FE/package-lock.json` through `npm install`
- Create: `FE/next.config.ts`
- Create: `FE/tsconfig.json`
- Create: `FE/eslint.config.mjs`
- Create: `FE/postcss.config.mjs`
- Create: `FE/.env.example`
- Create: `FE/README.md`
- Create: `FE/src/app/layout.tsx`
- Create: `FE/src/app/page.tsx`
- Create: `FE/src/app/page.test.tsx`
- Create: `FE/src/app/globals.css`
- Create: `FE/src/app/auth/callback/route.ts`
- Create: `FE/src/app/(protected)/layout.tsx`
- Create: `FE/src/app/(protected)/dashboard/page.tsx`
- Create: `FE/src/lib/env/public.ts`
- Create: `FE/src/lib/env/server.ts`
- Create: `FE/src/lib/supabase/client.ts`
- Create: `FE/src/lib/supabase/server.ts`
- Create: `FE/src/lib/supabase/proxy.ts`
- Create: `FE/proxy.ts`
- Create: `FE/vitest.config.ts`
- Create: `FE/src/test/setup.ts`
- Create: `FE/public/models/README.md`

**Interfaces:**
- Consumes: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_APP_URL`, optional `SUPABASE_SERVICE_ROLE_KEY`
- Produces: a runnable responsive shell, validated environment access, Supabase client factories, an OAuth callback, and a protected route boundary

- [x] **Step 1: Create the frontend test harness**

Create `package.json`, strict `tsconfig.json`, lint configuration, Vitest configuration, and test setup, then install dependencies:

```powershell
cd FE
npm install
```

Expected: dependency installation completes and `package-lock.json` is generated.

- [x] **Step 2: Write the shell smoke test first**

Create `FE/src/app/page.test.tsx` to render the landing page and assert the product name, Phase 1 status, and absence of feature-completion claims.

- [x] **Step 3: Run the test and verify RED**

Run:

```powershell
cd FE
npm test
```

Expected: failure because `src/app/page.tsx` does not exist yet.

- [x] **Step 4: Create the minimal frontend shell**

Create the package scripts:

```json
{
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint .",
  "typecheck": "tsc --noEmit",
  "test": "vitest run",
  "verify": "npm run lint && npm run typecheck && npm test && npm run build"
}
```

Implement a responsive Indonesian landing shell and authenticated dashboard boundary without adding product workflow pages.

- [x] **Step 5: Add secure Supabase infrastructure**

Implement browser, server, and Proxy client factories using the public anon key only. Keep service-role access in a server-only module that validates the environment but does not create or export an admin client in Phase 1. Next.js 16 renamed `middleware.ts` to `proxy.ts`; this plan follows the current framework convention while preserving the PRD's authentication-boundary intent.

- [x] **Step 6: Run the test and verify GREEN**

Run:

```powershell
cd FE
npm test
```

Expected: the landing-page smoke test passes.

### Task 3: Supabase backend skeleton and security documentation

**Files:**
- Create: `BE/.env.example`
- Create: `BE/README.md`
- Create: `BE/supabase/config.toml`
- Create: `BE/supabase/migrations/README.md`
- Create: `BE/supabase/seed.sql`
- Create: `BE/docs/data-model.md`
- Create: `BE/docs/erd.md`
- Create: `BE/docs/rls-matrix.md`
- Create: `BE/docs/storage-policy.md`
- Create: `BE/docs/ai-data-boundary.md`
- Create: `BE/docs/deployment.md`
- Create: `BE/supabase/functions/README.md`

**Interfaces:**
- Consumes: Supabase CLI and an external linked Supabase project in later phases
- Produces: local Supabase project configuration, an ordered migration roadmap, and explicit security/deployment boundaries

- [x] **Step 1: Create the backend project structure**

Add local Supabase configuration and an intentionally empty seed file. Do not create schema objects, seed users, or claim remote application.

- [x] **Step 2: Document the migration sequence**

Record the PRD migration order:

```text
001 extensions and enums
002 profiles and payment accounts
003 sessions and participants
004 orders and items
005 payment proofs
006 reminders
007 indexes and constraints
008 RLS policies
009 storage policies
```

- [x] **Step 3: Document security boundaries**

Record the private `payment-proofs` bucket, authorized signed-URL flow, full-table RLS requirement, untrusted input policy, service-role restriction, and client-side-only AI data boundary.

- [x] **Step 4: Validate the Supabase configuration**

Run:

```powershell
npx supabase@latest --workdir BE status
```

Expected: either local status is reported or an environment/Docker dependency is identified and documented without claiming a remote migration.

### Task 4: Verification and state reconciliation

**Files:**
- Modify: `README.md`
- Modify: `FE/README.md`
- Modify: `BE/README.md`

**Interfaces:**
- Consumes: completed Phase 1 files and command output
- Produces: a truthful final status with no undocumented failure

- [x] **Step 1: Run frontend verification**

Run:

```powershell
cd FE
npm run lint
npm run typecheck
npm test
npm run build
npm run verify
```

Expected: each command exits successfully, or its exact failure is added to the root README.

- [x] **Step 2: Audit secrets and forbidden artifacts**

Run:

```powershell
rg -n --hidden -g '!FE/node_modules/**' -g '!FE/.next/**' `
  'SUPABASE_SERVICE_ROLE_KEY=.+|sk-[A-Za-z0-9_-]+|payment-proofs.*public' .
git status --short
```

Expected: no populated secrets, no public payment-proof implementation, and only intentional new files.

- [x] **Step 3: Reconcile README statuses**

Mark only genuinely implemented subparts as `In Progress`, keep unimplemented requirements `Not Started`, and retain PRD-deferred functionality as `Deferred` only in the dedicated deferred section.

- [x] **Step 4: Review the final diff**

Run:

```powershell
git diff --check
git diff --stat
git status --short
```

Expected: no whitespace errors and no unrelated modifications.
