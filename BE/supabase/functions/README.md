# Database function status

The PRD requires database functions or triggers for:

- profile creation after Supabase Auth signup,
- consistent `updated_at` timestamps,
- reminder derivation and resolution.

The profile and `updated_at` trigger functions are implemented in
`20260723131200_profile_and_updated_at_triggers.sql` and verified locally.
Reminder derivation and resolution remain deferred; no reminder function or
table exists in Phase 2.
