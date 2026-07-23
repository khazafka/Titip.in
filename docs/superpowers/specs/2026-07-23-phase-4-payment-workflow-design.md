# Phase 4 Secure Payment Workflow Design

## Goal

Implement the approved Phase 4 payment workflow: requester amount owed,
private proof upload and replacement, authorized short-lived proof review,
buyer confirmation or rejection, payment timestamps, and basic per-session
reconciliation.

## Verified starting point

Phase 3 already provides:

- immutable payment-account snapshots when a session is created,
- masked account numbers in general session views,
- one order per requester/session,
- authoritative final item prices and requester totals,
- buyer/requester/outsider RLS boundaries,
- payment status enums and proof metadata columns,
- one-active-proof-per-order metadata constraint.

The Phase 3 README status audit matches the merged code for the session, order,
snapshot, lifecycle, total, and preservation requirements. One stale note will
be corrected: `FR-AI-006` has a real manual order form, so it is partially
implemented even though coexistence with future AI is not yet verifiable.

## Chosen architecture

Use a two-step authenticated upload:

1. `prepare_payment_proof` validates the authenticated order owner, payment
   state, MIME type, size, and amount owed; it creates inactive metadata with
   UUID-derived object naming.
2. The server action validates the file again, including its image signature,
   and uploads to the private bucket using the requester's authenticated
   Supabase client.
3. `finalize_payment_proof` verifies that the private object exists, activates
   the new proof, deactivates the previous rejected proof when replacing it,
   stores `submitted_at`, and changes the order to `PROOF_SUBMITTED`.

This is preferred over uploading before metadata because Storage policies can
authorize the exact prepared object and avoid arbitrary object names. It is
preferred over an Edge Function/service-role upload because ordinary payment
operations must preserve the user's own JWT and RLS identity.

If upload or finalization fails, the server action performs best-effort private
object and inactive-metadata cleanup. Inactive objects are never selectable by
requesters or buyers.

## Database and Storage

Create `20260723160000_phase4_payment_workflow.sql` with:

- private bucket `payment-proofs`,
- 5 MiB bucket limit and JPEG/PNG/WebP MIME allowlist,
- generated object paths shaped as `<order UUID>/<proof UUID>.<extension>`,
- Storage insert policy limited to the prepared proof's order owner,
- Storage select policy limited to active proofs and either the order owner or
  corresponding session buyer,
- Storage delete policy limited to the uploader's inactive proof,
- no public bucket or public URL policy,
- revoked direct authenticated reads of `payment_proofs.storage_path`,
- safe proof-summary RPC output that excludes `storage_path`,
- prepare, discard, finalize, review, and authorization helpers,
- buyer-only `CONFIRM` and `REJECT` decisions,
- exact status transitions and timestamps.

The active proof remains attached to the order in PostgreSQL. A rejected proof
stays active and reviewable until its replacement finalizes; finalization
deactivates it and activates the replacement in one database transaction.

## Authorization

- Only `orders.requester_id = auth.uid()` may prepare/finalize/discard a proof.
- Initial submission requires `UNPAID`; replacement requires
  `PROOF_REJECTED`.
- Submission and replacement require a positive derived final amount.
- Only `titip_sessions.buyer_id = auth.uid()` may confirm or reject.
- Review requires an active proof and `PROOF_SUBMITTED`.
- Requesters cannot review, including their own payment.
- Buyers cannot review orders from sessions they do not own.
- Signed URL creation first reads the safe authorized proof summary, derives
  the generated object path on the server, and requests a 60-second URL using
  the authenticated client.
- General session queries never select proof paths or signed URLs.

## File validation

The client checks:

- non-empty file,
- declared MIME in `image/jpeg`, `image/png`, or `image/webp`,
- size at most 5,242,880 bytes.

The server repeats those checks and validates magic bytes:

- JPEG starts with `FF D8 FF`,
- PNG starts with the standard eight-byte PNG signature,
- WebP contains `RIFF` and `WEBP` markers.

The server does not trust the uploaded filename. PostgreSQL generates the proof
UUID and deterministic extension.

## Application surface

Requester session detail adds a dedicated payment section that displays:

- full account snapshot only in that dedicated section,
- provider and account holder,
- requester amount owed,
- payment status and rejection reason,
- upload or rejected-proof replacement controls.

Buyer management adds:

- purchased total,
- confirmed paid total,
- outstanding balance,
- requester counts for unpaid, submitted, rejected, and paid,
- per-requester amount and payment state,
- explicit proof loading through a short-lived signed URL,
- confirm and reject controls.

The upload and review components remain usable at 320 px, 768 px, and desktop
widths. Proof images use bounded responsive containers.

## Error handling

Server actions return Indonesian user-safe messages and field errors. They do
not log account numbers, raw paths, signed URLs, proof bytes, or credentials.
Database exceptions are mapped to ownership, state, validation, or retry
messages. Signed URL failures do not expose the object path.

## Test design

Unit/contract tests cover:

- declared type, size, non-empty, and image-signature validation,
- upload action prepare/upload/finalize sequencing and cleanup,
- buyer decision parsing and action mapping,
- payment-state labels and reconciliation calculations,
- migration bucket privacy, Storage policies, RPC hardening, and path secrecy.

Live Supabase integration covers:

- own upload preparation/finalization,
- another requester's denial,
- unrelated user and unrelated buyer proof denial,
- corresponding buyer proof access,
- invalid MIME and oversized proof denial,
- `UNPAID -> PROOF_SUBMITTED`,
- buyer-only confirmation and rejection,
- `PROOF_REJECTED -> PROOF_SUBMITTED` replacement,
- previous proof becoming inactive,
- a private non-public object with a short-lived signed URL,
- final paid/outstanding reconciliation.

Edge acceptance covers a requester upload, buyer rejection, requester
replacement, buyer confirmation, and responsive payment/reconciliation UI.

## Exact phase boundary

Included:

- existing snapshot verification and dedicated payment instructions,
- amount owed,
- private proof upload/replacement,
- authorized 60-second signed proof URLs,
- buyer review and timestamps,
- basic reconciliation on session pages,
- accurate documentation.

Excluded:

- payment-account management UI,
- reminders,
- history/search pages,
- Excel export,
- AI,
- dependency upgrades,
- hosted Supabase/Vercel deployment.

