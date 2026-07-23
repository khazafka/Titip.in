# Private payment-proof storage

The approved bucket name is `payment-proofs`. It must be private.

Approved object path:

```text
{session_id}/{order_id}/{uploader_id}/{uuid}.{extension}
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

**Implementation status:** Not Started. The bucket and policies do not exist as
required by the approved Phase 2 boundary; payment-proof metadata constraints
do not imply that private object Storage is available.
