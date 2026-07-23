# Supabase deployment overview

Backend deployment is separate from Vercel frontend deployment.

Required sequence for the implemented migrations through Phase 3:

1. Link the exact hosted Supabase project.
2. Apply reviewed database migrations.
3. Verify RLS is enabled and effective on every application table.
4. Configure Supabase Auth site URL and allowlisted `/auth/callback` redirects.
5. Generate and compare TypeScript database types for `FE/`.
6. Configure Vercel public environment variables.
7. Deploy the `FE/` directory to Vercel.

Phase 3 does not link a hosted project, apply remote migrations, or create a
Storage bucket. Private proof Storage and its policies are intentionally
deferred. Local generated database types are committed.
