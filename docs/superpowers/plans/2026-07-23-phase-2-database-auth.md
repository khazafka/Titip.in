# Phase 2 Database and Authentication Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver the P0 Supabase schema and real Auth/profile foundation without implementing any Phase 3, P1, or P2 product workflow.

**Architecture:** Four timestamped SQL migrations create the approved database objects, secure trigger, explicit grants, and least-privilege RLS. Next.js server actions use the cookie-aware anon-key Supabase client for Auth, while the protected server layout verifies identity and profile reads remain subject to RLS.

**Tech Stack:** PostgreSQL 17, Supabase Auth/RLS/CLI, Next.js 16 App Router and Proxy, React 19, TypeScript 5.9, Zod 4, React Hook Form 7, Vitest and Testing Library.

## Global Constraints

- `TITIPTIN_PRD.md` is the single source of truth.
- Create exactly four enums and seven approved Phase 2 application tables.
- Do not create reminders, Storage buckets or policies, export, AI, or other P1/P2 functionality.
- Use timestamped migrations under `BE/supabase/migrations/`.
- Use only authenticated anon-key clients for ordinary operations.
- Enable RLS on every application table and grant no anonymous table access.
- Proxy is not an authorization boundary; protected server code and RLS are.
- Auth/Profile FRs remain `In Progress` without real Supabase-backed acceptance evidence.

---

### Task 1: Migration Contract Tests

**Files:**
- Create: `FE/src/test/migrations.test.ts`
- Test: `FE/src/test/migrations.test.ts`

**Interfaces:**
- Consumes: migration files under `BE/supabase/migrations/`
- Produces: executable assertions for migration inventory, table scope, trigger hardening, grants, RLS, and mutation-policy absence

- [ ] **Step 1: Write the failing migration test**

```ts
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const migrationDirectory = resolve(process.cwd(), "../BE/supabase/migrations");
const expectedMigrations = [
  "20260723131000_extensions_and_status_enums.sql",
  "20260723131100_core_schema.sql",
  "20260723131200_profile_and_updated_at_triggers.sql",
  "20260723131300_initial_rls_policies.sql",
];

function migration(name: string) {
  return readFileSync(resolve(migrationDirectory, name), "utf8").toLowerCase();
}

describe("Phase 2 migrations", () => {
  it("contains only the approved timestamped Phase 2 SQL migrations", () => {
    expect(
      readdirSync(migrationDirectory)
        .filter((name) => name.endsWith(".sql"))
        .sort(),
    ).toEqual(expectedMigrations);
  });

  it("creates the four approved enums and seven approved tables", () => {
    const enums = migration(expectedMigrations[0]);
    const schema = migration(expectedMigrations[1]);
    for (const name of [
      "session_status",
      "order_status",
      "item_status",
      "payment_status",
    ]) {
      expect(enums).toContain(`create type public.${name}`);
    }
    for (const table of [
      "profiles",
      "payment_accounts",
      "titip_sessions",
      "session_participants",
      "orders",
      "order_items",
      "payment_proofs",
    ]) {
      expect(schema).toContain(`create table public.${table}`);
    }
    expect(schema).not.toContain("create table public.reminders");
  });

  it("hardens the profile trigger and every table with RLS", () => {
    const triggers = migration(expectedMigrations[2]);
    const rls = migration(expectedMigrations[3]);
    expect(triggers).toContain("security definer");
    expect(triggers).toContain("set search_path = ''");
    for (const table of [
      "profiles",
      "payment_accounts",
      "titip_sessions",
      "session_participants",
      "orders",
      "order_items",
      "payment_proofs",
    ]) {
      expect(rls).toContain(
        `alter table public.${table} enable row level security`,
      );
    }
    expect(rls).toContain("revoke all");
    expect(rls).toContain("from anon");
  });
});
```

- [ ] **Step 2: Verify RED**

Run: `npm test -- src/test/migrations.test.ts`

Expected: FAIL because the four SQL files do not exist.

- [ ] **Step 3: Leave the failing test in place for Task 2**

No production file changes occur in this task.

### Task 2: Enums, Core Schema, and Trigger Migrations

**Files:**
- Create: `BE/supabase/migrations/20260723131000_extensions_and_status_enums.sql`
- Create: `BE/supabase/migrations/20260723131100_core_schema.sql`
- Create: `BE/supabase/migrations/20260723131200_profile_and_updated_at_triggers.sql`
- Modify: `BE/supabase/migrations/README.md`
- Test: `FE/src/test/migrations.test.ts`

**Interfaces:**
- Consumes: PRD status models and Section 16 columns
- Produces: enums, seven tables, constraints/indexes, `set_updated_at()`, `handle_new_user()`, and `on_auth_user_created`

- [ ] **Step 1: Create enum migration**

```sql
create extension if not exists pgcrypto with schema extensions;

create type public.session_status as enum
  ('OPEN', 'CLOSED', 'SHOPPING', 'COMPLETED', 'CANCELLED');
create type public.order_status as enum
  ('REQUESTED', 'PARTIALLY_PURCHASED', 'PURCHASED', 'UNAVAILABLE', 'DELIVERED', 'CANCELLED');
create type public.item_status as enum
  ('REQUESTED', 'PURCHASED', 'UNAVAILABLE', 'DELIVERED', 'CANCELLED');
create type public.payment_status as enum
  ('UNPAID', 'PROOF_SUBMITTED', 'PROOF_REJECTED', 'PAID');
```

- [ ] **Step 2: Create the seven-table schema**

```sql
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null
    check (display_name = btrim(display_name) and char_length(display_name) between 1 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.payment_accounts (
  id uuid primary key default extensions.gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  provider text not null
    check (provider = btrim(provider) and char_length(provider) between 1 and 50),
  account_number text not null
    check (account_number = btrim(account_number) and char_length(account_number) between 1 and 50),
  account_holder_name text not null
    check (account_holder_name = btrim(account_holder_name) and char_length(account_holder_name) between 1 and 100),
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.titip_sessions (
  id uuid primary key default extensions.gen_random_uuid(),
  buyer_id uuid not null references public.profiles (id) on delete restrict,
  destination text not null
    check (destination = btrim(destination) and char_length(destination) between 1 and 150),
  description text check (description is null or char_length(description) <= 500),
  order_deadline timestamptz not null,
  estimated_departure_at timestamptz,
  status public.session_status not null default 'OPEN',
  payment_provider_snapshot text not null check (char_length(payment_provider_snapshot) between 1 and 50),
  payment_account_number_snapshot text not null check (char_length(payment_account_number_snapshot) between 1 and 50),
  payment_account_holder_snapshot text not null check (char_length(payment_account_holder_snapshot) between 1 and 100),
  closed_at timestamptz,
  shopping_started_at timestamptz,
  completed_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.session_participants (
  id uuid primary key default extensions.gen_random_uuid(),
  session_id uuid not null references public.titip_sessions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null check (role in ('BUYER', 'REQUESTER')),
  joined_at timestamptz not null default now(),
  unique (session_id, user_id)
);

create table public.orders (
  id uuid primary key default extensions.gen_random_uuid(),
  session_id uuid not null references public.titip_sessions (id) on delete cascade,
  requester_id uuid not null references public.profiles (id) on delete restrict,
  status public.order_status not null default 'REQUESTED',
  payment_status public.payment_status not null default 'UNPAID',
  payment_rejection_reason text
    check (payment_rejection_reason is null or char_length(payment_rejection_reason) <= 500),
  delivered_at timestamptz,
  payment_confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (session_id, requester_id)
);

create table public.order_items (
  id uuid primary key default extensions.gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 100),
  quantity integer not null check (quantity between 1 and 20),
  notes text check (notes is null or char_length(notes) <= 300),
  estimated_unit_price bigint check (estimated_unit_price is null or estimated_unit_price >= 0),
  final_unit_price bigint check (final_unit_price is null or final_unit_price >= 0),
  status public.item_status not null default 'REQUESTED',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.payment_proofs (
  id uuid primary key default extensions.gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  uploader_id uuid not null references public.profiles (id) on delete restrict,
  storage_path text not null check (char_length(btrim(storage_path)) between 1 and 1024),
  mime_type text not null check (mime_type in ('image/jpeg', 'image/png', 'image/webp')),
  size_bytes bigint not null check (size_bytes between 1 and 5242880),
  is_active boolean not null default true,
  submitted_at timestamptz not null default now(),
  rejected_at timestamptz,
  verified_at timestamptz,
  verified_by uuid references public.profiles (id) on delete restrict
);

create unique index payment_accounts_one_default_per_user
  on public.payment_accounts (user_id) where is_default;
create unique index payment_proofs_one_active_per_order
  on public.payment_proofs (order_id) where is_active;
create index titip_sessions_buyer_id_idx on public.titip_sessions (buyer_id);
create index session_participants_user_id_idx on public.session_participants (user_id);
create index orders_requester_id_idx on public.orders (requester_id);
create index order_items_order_id_idx on public.order_items (order_id);
create index payment_proofs_uploader_id_idx on public.payment_proofs (uploader_id);
```

- [ ] **Step 3: Create trigger functions**

```sql
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  metadata_name text;
  fallback_name text;
  resolved_name text;
begin
  metadata_name := btrim(
    regexp_replace(coalesce(new.raw_user_meta_data ->> 'display_name', ''), '[[:cntrl:]]', '', 'g')
  );
  fallback_name := btrim(
    regexp_replace(coalesce(split_part(new.email, '@', 1), ''), '[[:cntrl:]]', '', 'g')
  );
  resolved_name := case
    when char_length(metadata_name) between 1 and 100 then metadata_name
    when char_length(fallback_name) between 1 and 100 then fallback_name
    else 'Pengguna'
  end;

  insert into public.profiles (id, display_name)
  values (new.id, resolved_name);
  return new;
end;
$$;
```

Also add `public.set_updated_at()` and attach it to every table with an
`updated_at` column.

- [ ] **Step 4: Verify GREEN for schema assertions**

Run: `npm test -- src/test/migrations.test.ts`

Expected: remaining failure only for the not-yet-created RLS migration.

### Task 3: Explicit Grants and Initial RLS

**Files:**
- Create: `BE/supabase/migrations/20260723131300_initial_rls_policies.sql`
- Modify: `BE/docs/rls-matrix.md`
- Test: `FE/src/test/migrations.test.ts`

**Interfaces:**
- Consumes: seven tables and `auth.uid()`
- Produces: explicit grants, RLS enablement, owner/shared read policies, and no future workflow mutations

- [ ] **Step 1: Revoke implicit application access**

```sql
revoke all on table
  public.profiles,
  public.payment_accounts,
  public.titip_sessions,
  public.session_participants,
  public.orders,
  public.order_items,
  public.payment_proofs
from anon;
```

- [ ] **Step 2: Grant only Phase 2 operations**

Grant authenticated `select, update` on profiles, CRUD on payment accounts, and
`select` only on the five future workflow tables. Grant service-role table
privileges for platform administration, but do not create or use a service-role
frontend client.

- [ ] **Step 3: Enable RLS and create policies**

Use `(select auth.uid())` comparisons. Add:

- own select/update for `profiles`;
- owner CRUD for `payment_accounts`;
- buyer select for `titip_sessions`;
- self or owning-buyer select for `session_participants`;
- requester or owning-buyer select for `orders`;
- requester or owning-buyer select for `order_items`;
- uploader/requester or owning-buyer select for `payment_proofs`.

Do not create insert/update/delete policies for sessions, participants, orders,
items, or payment proofs.

- [ ] **Step 4: Verify GREEN**

Run: `npm test -- src/test/migrations.test.ts`

Expected: all migration tests pass.

### Task 4: Auth Validation and Result Mapping

**Files:**
- Create: `FE/src/features/auth/schemas.ts`
- Create: `FE/src/features/auth/schemas.test.ts`
- Create: `FE/src/features/auth/messages.ts`
- Create: `FE/src/features/auth/messages.test.ts`
- Modify: `FE/src/lib/auth/redirect.ts`
- Modify: `FE/src/lib/auth/redirect.test.ts`

**Interfaces:**
- Produces: `loginSchema`, `registrationSchema`, `AuthActionState`, `mapAuthError()`, and safe internal redirects

- [ ] **Step 1: Write failing validation tests**

Test trimmed valid input, invalid email, password shorter than eight characters,
display names outside 1–100 characters, mismatched confirmation, and external
redirect rejection.

- [ ] **Step 2: Verify RED**

Run: `npm test -- src/features/auth/schemas.test.ts`

Expected: FAIL because the schemas do not exist.

- [ ] **Step 3: Implement schemas**

```ts
export const loginSchema = z.object({
  email: z.email("Masukkan alamat email yang valid.").trim().toLowerCase(),
  password: z.string().min(1, "Kata sandi wajib diisi."),
  next: z.string().optional(),
});

export const registrationSchema = z
  .object({
    displayName: z.string().trim().min(1).max(100),
    email: z.email().trim().toLowerCase(),
    password: z.string().min(8).max(72),
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Konfirmasi kata sandi tidak cocok.",
  });
```

- [ ] **Step 4: Implement stable Indonesian error mapping and verify GREEN**

Run: `npm test -- src/features/auth/schemas.test.ts src/features/auth/messages.test.ts src/lib/auth/redirect.test.ts`

Expected: all selected tests pass.

### Task 5: Auth Server Actions and Forms

**Files:**
- Create: `FE/src/features/auth/actions.ts`
- Create: `FE/src/features/auth/action-handlers.ts`
- Create: `FE/src/features/auth/action-handlers.test.ts`
- Create: `FE/src/components/auth/login-form.tsx`
- Create: `FE/src/components/auth/register-form.tsx`
- Create: `FE/src/components/auth/logout-button.tsx`
- Create: `FE/src/components/auth/auth-forms.test.tsx`
- Create: `FE/src/app/(auth)/layout.tsx`
- Create: `FE/src/app/(auth)/login/page.tsx`
- Create: `FE/src/app/(auth)/register/page.tsx`

**Interfaces:**
- Consumes: server Supabase client, validation schemas, safe redirect utility
- Produces: `loginAction`, `registerAction`, `logoutAction`, and responsive Auth UI

- [ ] **Step 1: Write failing handler and form tests**

Test invalid input avoids Supabase calls, valid registration sends only
`display_name` metadata, email-confirmation signup returns success state, login
returns a safe redirect result, and forms expose required accessible fields.

- [ ] **Step 2: Verify RED**

Run: `npm test -- src/features/auth/action-handlers.test.ts src/components/auth/auth-forms.test.tsx`

Expected: FAIL because handlers and forms do not exist.

- [ ] **Step 3: Implement injectable handlers**

Handlers accept a narrow Auth client interface so unit tests can exercise real
control flow without network calls. Registration calls `signUp`, login calls
`signInWithPassword`, and neither accepts a user ID or authorization metadata
from the client.

- [ ] **Step 4: Implement server actions**

Create the cookie-aware anon-key client in each action, delegate to the tested
handler, and redirect only after a successful session-bearing result. Logout
calls `supabase.auth.signOut()` then redirects to `/login`.

- [ ] **Step 5: Implement forms and routes**

Use `useActionState`, disabled pending buttons, `aria-live` status blocks,
autocomplete attributes, field errors, password guidance, and login/register
cross-links.

- [ ] **Step 6: Verify GREEN**

Run: `npm test -- src/features/auth/action-handlers.test.ts src/components/auth/auth-forms.test.tsx`

Expected: all selected tests pass.

### Task 6: Route Protection and Authenticated Profile Loading

**Files:**
- Create: `FE/src/lib/auth/routes.ts`
- Create: `FE/src/lib/auth/routes.test.ts`
- Modify: `FE/src/lib/supabase/proxy.ts`
- Modify: `FE/proxy.ts`
- Create: `FE/src/lib/supabase/database.types.ts`
- Modify: `FE/src/lib/supabase/client.ts`
- Modify: `FE/src/lib/supabase/server.ts`
- Create: `FE/src/features/profile/get-profile.ts`
- Create: `FE/src/features/profile/get-profile.test.ts`
- Modify: `FE/src/app/(protected)/layout.tsx`
- Modify: `FE/src/app/(protected)/dashboard/page.tsx`
- Create: `FE/src/app/(protected)/loading.tsx`
- Create: `FE/src/app/(protected)/error.tsx`
- Modify: `FE/src/app/page.tsx`
- Modify: `FE/src/app/page.test.tsx`
- Modify: `FE/src/app/globals.css`

**Interfaces:**
- Produces: route classification, typed Supabase clients, owner-RLS profile query, protected identity dashboard

- [ ] **Step 1: Write failing route and profile tests**

Test `/login`, `/register`, `/auth/callback`, and `/` as public; test private
route prefixes as protected; test successful, missing, and errored profile
query results.

- [ ] **Step 2: Verify RED**

Run: `npm test -- src/lib/auth/routes.test.ts src/features/profile/get-profile.test.ts`

Expected: FAIL because route/profile modules do not exist.

- [ ] **Step 3: Implement route classification and Proxy refresh**

Run Proxy for non-static requests, refresh cookies using `getClaims()`, redirect
only protected unauthenticated requests to `/login?next=...`, and redirect
authenticated users away from `/login` and `/register`.

- [ ] **Step 4: Type Supabase clients and implement profile query**

Pass `Database` to both client factories. Resolve the authenticated ID only from
validated claims, query `profiles` through the authenticated server client, and
return a discriminated success/error result.

- [ ] **Step 5: Implement protected UI states**

The protected layout repeats the claims check. Dashboard displays real profile
data or a recoverable error; `loading.tsx` and `error.tsx` provide route-level
states. Add logout and landing Auth calls to action.

- [ ] **Step 6: Verify GREEN**

Run: `npm test`

Expected: all test files pass.

### Task 7: Documentation, Migration Tooling, and Final Verification

**Files:**
- Modify: `README.md`
- Modify: `BE/README.md`
- Modify: `BE/docs/data-model.md`
- Modify: `BE/docs/erd.md`
- Modify: `BE/docs/rls-matrix.md`
- Modify: `BE/supabase/migrations/README.md`
- Modify: `FE/README.md`

**Interfaces:**
- Consumes: implemented diff and fresh verification output
- Produces: accurate implementation status and handoff

- [ ] **Step 1: Validate PRD filename and FR inventory**

Run:

```powershell
$legacyPrdName = "TITIPTIN_FULL_" + "UPDATED_PRD.md"
rg --fixed-strings $legacyPrdName .
$prdIds = Select-String -Path TITIPTIN_PRD.md -Pattern '^### (FR-[A-Z0-9-]+)$'
$readmeIds = Select-String -Path README.md -Pattern '^\| (FR-[A-Z0-9-]+) \|'
```

Expected: no stale filename and identical 62-ID sets.

- [ ] **Step 2: Attempt migration validation**

Run:

```powershell
npx supabase db reset --workdir BE
npx supabase db lint --workdir BE --local
```

If Docker or the local stack is unavailable, capture the exact error and record
the migrations as implemented but unapplied/unverified against PostgreSQL.

- [ ] **Step 3: Run full frontend verification**

Run:

```powershell
cd FE
npm run lint
npm run typecheck
npm test
npm run build
```

Expected: every command exits zero.

- [ ] **Step 4: Verify responsive UI**

Start the production or development server with non-secret test Supabase
configuration, capture `/login` and `/register` at 320×800, 768×1024, and
1440×1000, and inspect screenshots for overflow, readable form hierarchy,
44-pixel actions, and visible validation/status regions.

- [ ] **Step 5: Update README accurately**

Record changed files, four migration contents and unapplied/applied status,
security controls, verification evidence, blockers, and latest update.
Change:

- `FR-AUTH-001`: `Not Started` → `In Progress`
- `FR-AUTH-002`: `Not Started` → `In Progress`
- `FR-AUTH-003`: remain `In Progress`
- `FR-PROFILE-001`: `Not Started` → `In Progress`

Do not mark these FRs `Done` without real Supabase-backed acceptance evidence.
