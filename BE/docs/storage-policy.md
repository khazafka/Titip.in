# Private payment-proof storage

The approved bucket name is `payment-proofs`. It must be private.

Approved object path:

```text
{order_id}/{server_generated_proof_id}.{server_selected_extension}
```

Required controls:

- accept only JPG, JPEG, PNG, and WebP content up to 5 MB,
- validate MIME type and non-empty content on client and server,
- generate filenames rather than trusting original filenames,
- allow only the order owner to upload or replace proof,
- allow only the requester and corresponding buyer to access proof,
- authorize before generating a short-lived signed URL,
- never expose raw storage paths in general queries,
- never generate public URLs.

**Implementation status:** Applied and verified locally in Phase 4.

The migration creates `payment-proofs` with `public = false`, a 5 MiB object
limit, and `image/jpeg`, `image/png`, and `image/webp` allowlisting. Application
validation accepts JPG/JPEG as `image/jpeg`, PNG, and WebP, checks non-empty
content and signatures, and does not trust the browser filename.

Storage policies:

- `payment_proof_objects_insert_prepared`: the authenticated order owner may
  upload only the exact inactive path prepared for that user/order.
- `payment_proof_objects_select_involved`: only the order requester or
  corresponding session buyer may read an active submitted object.
- `payment_proof_objects_delete_inactive`: the owner/uploader may clean up only
  an inactive object.

Raw paths are withheld by revoking authenticated table reads and returning a
safe proof summary RPC. The server action authorizes through that summary and
creates a 60-second signed URL with the caller's normal authenticated client.
Proof activation rechecks stored object MIME/size metadata against the prepared
record. No public URL or service-role application client is used. Local
acceptance proves requester/buyer access, unrelated-user denial, metadata
mismatch denial, public URL denial, and signed URL expiry; hosted Storage
remains unverified until project linkage.

Application server validation additionally checks image signatures. Supabase
Storage itself enforces declared MIME/size but does not inspect file magic bytes
for a direct authenticated API caller that spoofs an allowed content type; this
residual content-inspection limitation is documented for production hardening.
