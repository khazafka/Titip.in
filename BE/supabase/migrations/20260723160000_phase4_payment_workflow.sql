insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'payment-proofs',
  'payment-proofs',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  name = excluded.name,
  public = false,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

alter table public.payment_proofs
  alter column submitted_at drop not null,
  alter column submitted_at drop default;

revoke select on table public.payment_proofs from authenticated;

create or replace function public.payment_proof_extension(p_mime_type text)
returns text
language sql
immutable
security definer
set search_path = ''
as $$
  select case p_mime_type
    when 'image/jpeg' then 'jpg'
    when 'image/png' then 'png'
    when 'image/webp' then 'webp'
    else null
  end;
$$;

create or replace function public.can_upload_payment_proof_object(
  p_object_name text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    auth.uid() is not null
    and exists (
      select 1
      from public.payment_proofs as proof
      join public.orders as session_order
        on session_order.id = proof.order_id
      where proof.storage_path = p_object_name
        and proof.uploader_id = auth.uid()
        and session_order.requester_id = auth.uid()
        and proof.is_active = false
        and proof.submitted_at is null
    );
$$;

create or replace function public.can_read_payment_proof_object(
  p_object_name text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    auth.uid() is not null
    and exists (
      select 1
      from public.payment_proofs as proof
      join public.orders as session_order
        on session_order.id = proof.order_id
      join public.titip_sessions as session
        on session.id = session_order.session_id
      where proof.storage_path = p_object_name
        and proof.is_active
        and proof.submitted_at is not null
        and (
          session_order.requester_id = auth.uid()
          or session.buyer_id = auth.uid()
        )
    );
$$;

create or replace function public.can_delete_payment_proof_object(
  p_object_name text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    auth.uid() is not null
    and exists (
      select 1
      from public.payment_proofs as proof
      join public.orders as session_order
        on session_order.id = proof.order_id
      where proof.storage_path = p_object_name
        and proof.uploader_id = auth.uid()
        and session_order.requester_id = auth.uid()
        and proof.is_active = false
    );
$$;

create policy payment_proof_objects_insert_prepared
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'payment-proofs'
  and public.can_upload_payment_proof_object(name)
);

create policy payment_proof_objects_select_involved
on storage.objects
for select
to authenticated
using (
  bucket_id = 'payment-proofs'
  and public.can_read_payment_proof_object(name)
);

create policy payment_proof_objects_delete_inactive
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'payment-proofs'
  and public.can_delete_payment_proof_object(name)
);

create or replace function public.prepare_payment_proof(
  p_order_id uuid,
  p_mime_type text,
  p_size_bytes bigint
)
returns table (
  proof_id uuid,
  object_path text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  acting_user_id uuid := auth.uid();
  target_order public.orders%rowtype;
  generated_proof_id uuid := extensions.gen_random_uuid();
  generated_extension text;
  generated_path text;
  amount_owed bigint;
begin
  if acting_user_id is null then
    raise exception using errcode = 'P0001', message = 'AUTH_REQUIRED';
  end if;

  generated_extension := public.payment_proof_extension(p_mime_type);
  if generated_extension is null then
    raise exception using errcode = 'P0001', message = 'INVALID_PROOF_MIME';
  end if;

  if p_size_bytes is null or p_size_bytes < 1 or p_size_bytes > 5242880 then
    raise exception using errcode = 'P0001', message = 'INVALID_PROOF_SIZE';
  end if;

  select *
  into target_order
  from public.orders
  where id = p_order_id
  for update;

  if target_order.id is null then
    raise exception using errcode = 'P0001', message = 'ORDER_NOT_FOUND';
  end if;

  if target_order.requester_id <> acting_user_id then
    raise exception using errcode = 'P0001', message = 'FORBIDDEN';
  end if;

  if target_order.status = 'CANCELLED'::public.order_status then
    raise exception using errcode = 'P0001', message = 'ORDER_CANCELLED';
  end if;

  if target_order.payment_status not in (
    'UNPAID'::public.payment_status,
    'PROOF_REJECTED'::public.payment_status
  ) then
    raise exception using errcode = 'P0001', message = 'INVALID_PAYMENT_STATE';
  end if;

  select coalesce(
    sum(item.quantity * item.final_unit_price)
      filter (
        where item.status in (
          'PURCHASED'::public.item_status,
          'DELIVERED'::public.item_status
        )
        and item.final_unit_price is not null
      ),
    0
  )
  into amount_owed
  from public.order_items as item
  where item.order_id = p_order_id;

  if amount_owed <= 0 then
    raise exception using errcode = 'P0001', message = 'AMOUNT_OWED_REQUIRED';
  end if;

  generated_path :=
    p_order_id::text || '/' || generated_proof_id::text || '.' ||
    generated_extension;

  insert into public.payment_proofs (
    id,
    order_id,
    uploader_id,
    storage_path,
    mime_type,
    size_bytes,
    is_active,
    submitted_at
  )
  values (
    generated_proof_id,
    p_order_id,
    acting_user_id,
    generated_path,
    p_mime_type,
    p_size_bytes,
    false,
    null
  );

  return query
  select generated_proof_id, generated_path;
end;
$$;

create or replace function public.discard_payment_proof(p_proof_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  acting_user_id uuid := auth.uid();
  target_proof public.payment_proofs%rowtype;
begin
  if acting_user_id is null then
    raise exception using errcode = 'P0001', message = 'AUTH_REQUIRED';
  end if;

  select *
  into target_proof
  from public.payment_proofs
  where id = p_proof_id
  for update;

  if target_proof.id is null then
    return;
  end if;

  if target_proof.uploader_id <> acting_user_id
    or target_proof.is_active
    or target_proof.submitted_at is not null then
    raise exception using errcode = 'P0001', message = 'FORBIDDEN';
  end if;

  delete from public.payment_proofs
  where id = p_proof_id;
end;
$$;

create or replace function public.finalize_payment_proof(p_proof_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  acting_user_id uuid := auth.uid();
  target_proof public.payment_proofs%rowtype;
  target_order public.orders%rowtype;
begin
  if acting_user_id is null then
    raise exception using errcode = 'P0001', message = 'AUTH_REQUIRED';
  end if;

  select *
  into target_proof
  from public.payment_proofs
  where id = p_proof_id
  for update;

  if target_proof.id is null then
    raise exception using errcode = 'P0001', message = 'PROOF_NOT_FOUND';
  end if;

  select *
  into target_order
  from public.orders
  where id = target_proof.order_id
  for update;

  if target_order.requester_id <> acting_user_id
    or target_proof.uploader_id <> acting_user_id then
    raise exception using errcode = 'P0001', message = 'FORBIDDEN';
  end if;

  if target_proof.is_active or target_proof.submitted_at is not null then
    raise exception using errcode = 'P0001', message = 'PROOF_ALREADY_FINALIZED';
  end if;

  if target_order.payment_status not in (
    'UNPAID'::public.payment_status,
    'PROOF_REJECTED'::public.payment_status
  ) then
    raise exception using errcode = 'P0001', message = 'INVALID_PAYMENT_STATE';
  end if;

  if not exists (
    select 1
    from storage.objects as object
    where object.bucket_id = 'payment-proofs'
      and object.name = target_proof.storage_path
  ) then
    raise exception using errcode = 'P0001', message = 'PROOF_OBJECT_MISSING';
  end if;

  if target_order.payment_status = 'PROOF_REJECTED'::public.payment_status then
    update public.payment_proofs
    set is_active = false
    where order_id = target_order.id
      and is_active
      and id <> target_proof.id;
  elsif exists (
    select 1
    from public.payment_proofs
    where order_id = target_order.id
      and is_active
  ) then
    raise exception using errcode = 'P0001', message = 'ACTIVE_PROOF_EXISTS';
  end if;

  update public.payment_proofs
  set
    is_active = true,
    submitted_at = now(),
    rejected_at = null,
    verified_at = null,
    verified_by = null
  where id = target_proof.id;

  update public.orders
  set
    payment_status = 'PROOF_SUBMITTED'::public.payment_status,
    payment_rejection_reason = null,
    payment_confirmed_at = null
  where id = target_order.id;
end;
$$;

create or replace function public.review_payment_proof(
  p_order_id uuid,
  p_decision text,
  p_rejection_reason text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  acting_user_id uuid := auth.uid();
  target_order public.orders%rowtype;
  target_session public.titip_sessions%rowtype;
  target_proof_id uuid;
  normalized_reason text := nullif(btrim(p_rejection_reason), '');
begin
  if acting_user_id is null then
    raise exception using errcode = 'P0001', message = 'AUTH_REQUIRED';
  end if;

  if p_decision not in ('CONFIRM', 'REJECT') then
    raise exception using errcode = 'P0001', message = 'INVALID_REVIEW_DECISION';
  end if;

  if normalized_reason is not null and char_length(normalized_reason) > 500 then
    raise exception using errcode = 'P0001', message = 'REJECTION_REASON_TOO_LONG';
  end if;

  select *
  into target_order
  from public.orders
  where id = p_order_id
  for update;

  if target_order.id is null then
    raise exception using errcode = 'P0001', message = 'ORDER_NOT_FOUND';
  end if;

  select *
  into target_session
  from public.titip_sessions
  where id = target_order.session_id;

  if target_session.buyer_id <> acting_user_id then
    raise exception using errcode = 'P0001', message = 'FORBIDDEN';
  end if;

  if target_order.requester_id = acting_user_id then
    raise exception using
      errcode = 'P0001',
      message = 'SELF_PAYMENT_REVIEW_FORBIDDEN';
  end if;

  if target_order.payment_status <> 'PROOF_SUBMITTED'::public.payment_status then
    raise exception using errcode = 'P0001', message = 'INVALID_PAYMENT_STATE';
  end if;

  select id
  into target_proof_id
  from public.payment_proofs
  where order_id = p_order_id
    and is_active
    and submitted_at is not null
  for update;

  if target_proof_id is null then
    raise exception using errcode = 'P0001', message = 'ACTIVE_PROOF_NOT_FOUND';
  end if;

  if p_decision = 'CONFIRM' then
    update public.payment_proofs
    set
      verified_at = now(),
      verified_by = acting_user_id,
      rejected_at = null
    where id = target_proof_id;

    update public.orders
    set
      payment_status = 'PAID'::public.payment_status,
      payment_rejection_reason = null,
      payment_confirmed_at = now()
    where id = p_order_id;
  else
    update public.payment_proofs
    set
      rejected_at = now(),
      verified_at = null,
      verified_by = acting_user_id
    where id = target_proof_id;

    update public.orders
    set
      payment_status = 'PROOF_REJECTED'::public.payment_status,
      payment_rejection_reason = normalized_reason,
      payment_confirmed_at = null
    where id = p_order_id;
  end if;
end;
$$;

create or replace function public.get_payment_proof_summary(p_order_id uuid)
returns table (
  proof_id uuid,
  mime_type text,
  size_bytes bigint,
  submitted_at timestamptz,
  rejected_at timestamptz,
  verified_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  acting_user_id uuid := auth.uid();
begin
  if acting_user_id is null then
    raise exception using errcode = 'P0001', message = 'AUTH_REQUIRED';
  end if;

  if not exists (
    select 1
    from public.orders as session_order
    join public.titip_sessions as session
      on session.id = session_order.session_id
    where session_order.id = p_order_id
      and (
        session_order.requester_id = acting_user_id
        or session.buyer_id = acting_user_id
      )
  ) then
    raise exception using errcode = 'P0001', message = 'FORBIDDEN';
  end if;

  return query
  select
    proof.id,
    proof.mime_type,
    proof.size_bytes,
    proof.submitted_at,
    proof.rejected_at,
    proof.verified_at
  from public.payment_proofs as proof
  where proof.order_id = p_order_id
    and proof.is_active
    and proof.submitted_at is not null
  limit 1;
end;
$$;

revoke all on function public.payment_proof_extension(text)
from public, anon, authenticated;
revoke all on function public.can_upload_payment_proof_object(text)
from public, anon, authenticated;
revoke all on function public.can_read_payment_proof_object(text)
from public, anon, authenticated;
revoke all on function public.can_delete_payment_proof_object(text)
from public, anon, authenticated;

grant execute on function public.can_upload_payment_proof_object(text)
to authenticated;
grant execute on function public.can_read_payment_proof_object(text)
to authenticated;
grant execute on function public.can_delete_payment_proof_object(text)
to authenticated;

revoke all on function public.prepare_payment_proof(uuid, text, bigint)
from public, anon, authenticated;
revoke all on function public.discard_payment_proof(uuid)
from public, anon, authenticated;
revoke all on function public.finalize_payment_proof(uuid)
from public, anon, authenticated;
revoke all on function public.review_payment_proof(uuid, text, text)
from public, anon, authenticated;
revoke all on function public.get_payment_proof_summary(uuid)
from public, anon, authenticated;

grant execute on function public.prepare_payment_proof(uuid, text, bigint)
to authenticated;
grant execute on function public.discard_payment_proof(uuid)
to authenticated;
grant execute on function public.finalize_payment_proof(uuid)
to authenticated;
grant execute on function public.review_payment_proof(uuid, text, text)
to authenticated;
grant execute on function public.get_payment_proof_summary(uuid)
to authenticated;
