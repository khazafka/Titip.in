# TitipTin Frontend

This directory contains the Vercel-deployed Next.js App Router application.
The current implementation is the Phase 1 foundation, not a completed product.

## Implemented foundation

- Next.js 16 and React 19 application shell
- strict TypeScript configuration
- ESLint and Tailwind CSS
- Vitest and Testing Library
- responsive Indonesian landing shell
- validated public and server-only environment boundaries
- Supabase browser and server client factories
- Next.js 16 `proxy.ts` session refresh boundary
- authenticated callback route
- protected dashboard layout

Next.js 16 renamed `middleware.ts` to `proxy.ts`. The project intentionally uses
the current filename while fulfilling the PRD's middleware/auth-boundary role.

## Not implemented in Phase 1

Registration, login forms, profiles, sessions, orders, payment accounts,
payment-proof storage, reconciliation, history, reminders, Excel export, and AI
inference remain incomplete. See the root `README.md` for requirement-level
status.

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
npm run build
npm run verify
```

Do not expose `SUPABASE_SERVICE_ROLE_KEY` through browser code or a
`NEXT_PUBLIC_` variable. It is not used by the Phase 1 application.

## Vercel

Configure Vercel with `FE` as the root directory, `npm install` as the install
command, and `npm run build` as the build command. Add environment variables in
the Vercel project settings; do not commit `.env.local`.
