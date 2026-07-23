# Supabase deployment overview

Backend deployment is separate from Vercel frontend deployment.

Required sequence after migrations are implemented:

1. Link the exact hosted Supabase project.
2. Apply reviewed database migrations.
3. Verify RLS is enabled and effective on every application table.
4. Create and verify the private `payment-proofs` bucket.
5. Apply and test Storage policies.
6. Configure Supabase Auth redirect URLs.
7. Generate TypeScript database types for `FE/`.
8. Configure Vercel public environment variables.
9. Deploy the `FE/` directory to Vercel.

Phase 1 does not link a project, apply remote migrations, create a Storage
bucket, or generate database types.
