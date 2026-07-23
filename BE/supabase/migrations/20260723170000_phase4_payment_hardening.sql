create or replace function public.validate_payment_proof_activation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  stored_mime_type text;
  stored_size_bytes bigint;
begin
  if new.is_active and new.submitted_at is not null
    and (
      old.is_active is distinct from new.is_active
      or old.submitted_at is distinct from new.submitted_at
    ) then
    select
      object.metadata ->> 'mimetype',
      nullif(object.metadata ->> 'size', '')::bigint
    into
      stored_mime_type,
      stored_size_bytes
    from storage.objects as object
    where object.bucket_id = 'payment-proofs'
      and object.name = new.storage_path;

    if stored_mime_type is null or stored_size_bytes is null then
      raise exception using
        errcode = 'P0001',
        message = 'PROOF_OBJECT_METADATA_MISSING';
    end if;

    if stored_mime_type <> new.mime_type
      or stored_size_bytes <> new.size_bytes
      or stored_size_bytes < 1
      or stored_size_bytes > 5242880 then
      raise exception using
        errcode = 'P0001',
        message = 'PROOF_OBJECT_METADATA_MISMATCH';
    end if;
  end if;

  return new;
end;
$$;

create trigger validate_payment_proof_activation
before update of is_active, submitted_at on public.payment_proofs
for each row
execute function public.validate_payment_proof_activation();

create or replace function public.prevent_locked_payment_order_item_changes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_payment_status public.payment_status;
  old_affects_total boolean;
  new_affects_total boolean;
begin
  select session_order.payment_status
  into current_payment_status
  from public.orders as session_order
  where session_order.id = old.order_id;

  old_affects_total := old.status in (
    'PURCHASED'::public.item_status,
    'DELIVERED'::public.item_status
  );
  new_affects_total := new.status in (
    'PURCHASED'::public.item_status,
    'DELIVERED'::public.item_status
  );

  if current_payment_status in (
    'PROOF_SUBMITTED'::public.payment_status,
    'PAID'::public.payment_status
  ) and (
    old.quantity is distinct from new.quantity
    or old.final_unit_price is distinct from new.final_unit_price
    or old_affects_total is distinct from new_affects_total
  ) then
    raise exception using
      errcode = 'P0001',
      message = 'PAYMENT_AMOUNT_LOCKED';
  end if;

  return new;
end;
$$;

create trigger prevent_locked_payment_order_item_changes
before update on public.order_items
for each row
execute function public.prevent_locked_payment_order_item_changes();

revoke all on function public.validate_payment_proof_activation()
from public, anon, authenticated;
revoke all on function public.prevent_locked_payment_order_item_changes()
from public, anon, authenticated;
