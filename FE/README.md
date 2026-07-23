# TitipTin Frontend

This directory contains the Vercel-deployed Next.js App Router application.
The current implementation includes the Phase 2 database/auth foundation and
the verified Phase 3 core workflow and Phase 4 secure payment workflow.

## Implemented through Phase 4

- Next.js 16 and React 19 application shell
- strict TypeScript configuration
- ESLint and Tailwind CSS
- Vitest and Testing Library
- responsive Indonesian landing shell
- validated public and server-only environment boundaries
- generated, typed Supabase browser/server/Proxy clients using the anon key
- registration and login forms with Zod validation and stable error messages
- logout action and email-confirmation callback redirect
- Next.js 16 `proxy.ts` session refresh and optimistic routing
- protected server layout that revalidates claims
- authenticated, RLS-backed profile loading with loading/error states
- authenticated-only atomic session/order/lifecycle/item RPC actions
- active-session dashboard and `/sessions` list
- validated session creation with saved or session-specific payment details
- session detail, repeatable manual order, and buyer management pages
- deadline-safe submit/edit/cancel, purchase outcomes, final prices, totals,
  delivery, and completion
- responsive core UI verified at mobile, tablet, and desktop widths
- requester-only private proof upload/replacement with layered file validation
- requester payment instructions with the immutable session account snapshot
- buyer-only short-lived proof review, confirmation, and rejection controls
- purchased/paid/outstanding totals and per-payment-state requester counts
- locked submitted/paid amounts with unchanged-price delivery still available
- responsive payment UI and real two-user Edge acceptance
- unit, local Supabase integration, and Edge browser acceptance tests

Next.js 16 renamed `middleware.ts` to `proxy.ts`. The project intentionally uses
the current filename while fulfilling the PRD's middleware/auth-boundary role.

## Not implemented in Phase 4

Payment-account management UI, complete history/search, reminders, Excel
export, and AI inference remain incomplete. The database still denies direct
workflow table mutations; implemented core/payment actions use narrow
authenticated PostgreSQL functions and private Storage policies. See the root
`README.md` for requirement-level status.

## Local development

1. Copy `.env.example` to `.env.local`.
2. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
3. Install dependencies with `npm install`.
4. Start the application with `npm run dev`.

Available checks:

```bash
npm run lint
npm run typecheck
npm test
npm run test:integration
npm run test:e2e
npm run build
npm run verify
```

Do not expose `SUPABASE_SERVICE_ROLE_KEY` through browser code or a
`NEXT_PUBLIC_` variable. It is not used by the application; the local
integration test uses it only for administrative fixture seeding.

## Vercel

Configure Vercel with `FE` as the root directory, `npm install` as the install
command, and `npm run build` as the build command. Add environment variables in
the Vercel project settings; do not commit `.env.local`.
