# Supabase deployment overview

Backend deployment is separate from Vercel frontend deployment.

Required sequence for the implemented migrations through Phase 4:

1. Link the exact hosted Supabase project.
2. Apply reviewed database migrations.
3. Verify RLS is enabled and effective on every application table.
4. Configure Supabase Auth site URL and allowlisted `/auth/callback` redirects.
5. Generate and compare TypeScript database types for `FE/`.
6. Configure Vercel public environment variables.
7. Deploy the `FE/` directory to Vercel.

Phase 4 does not link a hosted project or apply remote migrations. The private
bucket is created by migration, but hosted bucket limits, object policies,
authorized signed URLs, and expiry behavior must be reverified against the
linked project before production use. Local generated database types are
committed.
