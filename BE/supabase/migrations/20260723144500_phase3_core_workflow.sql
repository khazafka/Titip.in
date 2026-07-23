create or replace function public.current_titip_user_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid();
$$;

create or replace function public.can_access_titip_session(
  p_session_id uuid,
  p_user_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    p_user_id is not null
    and exists (
      select 1
      from public.titip_sessions as session
      where session.id = p_session_id
        and (
          session.buyer_id = p_user_id
          or session.status = 'OPEN'::public.session_status
          or exists (
            select 1
            from public.session_participants as participant
            where participant.session_id = session.id
              and participant.user_id = p_user_id
          )
        )
    );
$$;

create or replace function public.can_view_workflow_profile(
  p_profile_id uuid,
  p_viewer_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    p_viewer_id is not null
    and (
      p_profile_id = p_viewer_id
      or exists (
        select 1
        from public.titip_sessions as session
        where session.buyer_id = p_profile_id
          and session.status = 'OPEN'::public.session_status
      )
      or exists (
        select 1
        from public.session_participants as viewer_participant
        join public.session_participants as target_participant
          on target_participant.session_id = viewer_participant.session_id
        where viewer_participant.user_id = p_viewer_id
          and target_participant.user_id = p_profile_id
      )
      or exists (
        select 1
        from public.titip_sessions as session
        join public.orders as session_order
          on session_order.session_id = session.id
        where (
          session.buyer_id = p_viewer_id
          and session_order.requester_id = p_profile_id
        )
        or (
          session.buyer_id = p_profile_id
          and session_order.requester_id = p_viewer_id
        )
      )
    );
$$;

create or replace function public.can_read_titip_order(
  p_order_id uuid,
  p_user_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    p_user_id is not null
    and exists (
      select 1
      from public.orders as session_order
      join public.titip_sessions as session
        on session.id = session_order.session_id
      where session_order.id = p_order_id
        and (
          session_order.requester_id = p_user_id
          or session.buyer_id = p_user_id
        )
    );
$$;

create or replace function public.refresh_titip_order_status(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_count integer;
  purchased_count integer;
  unavailable_count integer;
  delivered_count integer;
  cancelled_count integer;
  next_status public.order_status;
begin
  select
    count(*) filter (where item.status = 'REQUESTED'::public.item_status),
    count(*) filter (where item.status = 'PURCHASED'::public.item_status),
    count(*) filter (where item.status = 'UNAVAILABLE'::public.item_status),
    count(*) filter (where item.status = 'DELIVERED'::public.item_status),
    count(*) filter (where item.status = 'CANCELLED'::public.item_status)
  into
    requested_count,
    purchased_count,
    unavailable_count,
    delivered_count,
    cancelled_count
  from public.order_items as item
  where item.order_id = p_order_id;

  if requested_count + purchased_count + unavailable_count
    + delivered_count + cancelled_count = 0 then
    raise exception using errcode = 'P0001', message = 'ORDER_ITEMS_REQUIRED';
  elsif requested_count > 0 and purchased_count + delivered_count > 0 then
    next_status := 'PARTIALLY_PURCHASED'::public.order_status;
  elsif requested_count > 0 then
    next_status := 'REQUESTED'::public.order_status;
  elsif purchased_count > 0 and unavailable_count + cancelled_count > 0 then
    next_status := 'PARTIALLY_PURCHASED'::public.order_status;
  elsif purchased_count > 0 then
    next_status := 'PURCHASED'::public.order_status;
  elsif delivered_count > 0 then
    next_status := 'DELIVERED'::public.order_status;
  elsif unavailable_count > 0 then
    next_status := 'UNAVAILABLE'::public.order_status;
  else
    next_status := 'CANCELLED'::public.order_status;
  end if;

  update public.orders
  set
    status = next_status,
    delivered_at = case
      when next_status = 'DELIVERED'::public.order_status
        then coalesce(delivered_at, now())
      else null
    end
  where id = p_order_id;
end;
$$;

create policy profiles_select_workflow_visible
on public.profiles
for select
to authenticated
using (
  public.can_view_workflow_profile(id, (select auth.uid()))
);

create policy titip_sessions_select_workflow
on public.titip_sessions
for select
to authenticated
using (
  status = 'OPEN'::public.session_status
  or public.can_access_titip_session(id, (select auth.uid()))
);

create or replace function public.create_titip_session(
  p_destination text,
  p_description text,
  p_order_deadline timestamptz,
  p_estimated_departure_at timestamptz,
  p_payment_account_id uuid,
  p_payment_provider text,
  p_payment_account_number text,
  p_payment_account_holder text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  acting_user_id uuid := auth.uid();
  created_session_id uuid;
  snapshot_provider text;
  snapshot_account_number text;
  snapshot_account_holder text;
begin
  if acting_user_id is null then
    raise exception using errcode = 'P0001', message = 'AUTH_REQUIRED';
  end if;

  if p_order_deadline is null or p_order_deadline <= now() then
    raise exception using errcode = 'P0001', message = 'DEADLINE_MUST_BE_FUTURE';
  end if;

  if p_payment_account_id is not null then
    if nullif(btrim(p_payment_provider), '') is not null
      or nullif(btrim(p_payment_account_number), '') is not null
      or nullif(btrim(p_payment_account_holder), '') is not null then
      raise exception using errcode = 'P0001', message = 'PAYMENT_SOURCE_CONFLICT';
    end if;

    select
      account.provider,
      account.account_number,
      account.account_holder_name
    into
      snapshot_provider,
      snapshot_account_number,
      snapshot_account_holder
    from public.payment_accounts as account
    where account.id = p_payment_account_id
      and account.user_id = acting_user_id;

    if snapshot_provider is null then
      raise exception using errcode = 'P0001', message = 'PAYMENT_ACCOUNT_INVALID';
    end if;
  else
    snapshot_provider := nullif(btrim(p_payment_provider), '');
    snapshot_account_number := nullif(btrim(p_payment_account_number), '');
    snapshot_account_holder := nullif(btrim(p_payment_account_holder), '');

    if snapshot_provider is null
      or snapshot_account_number is null
      or snapshot_account_holder is null then
      raise exception using errcode = 'P0001', message = 'PAYMENT_DETAILS_REQUIRED';
    end if;
  end if;

  insert into public.titip_sessions (
    buyer_id,
    destination,
    description,
    order_deadline,
    estimated_departure_at,
    payment_provider_snapshot,
    payment_account_number_snapshot,
    payment_account_holder_snapshot
  )
  values (
    acting_user_id,
    btrim(p_destination),
    nullif(btrim(p_description), ''),
    p_order_deadline,
    p_estimated_departure_at,
    snapshot_provider,
    snapshot_account_number,
    snapshot_account_holder
  )
  returning id into created_session_id;

  insert into public.session_participants (session_id, user_id, role)
  values (created_session_id, acting_user_id, 'BUYER');

  return created_session_id;
end;
$$;

create or replace function public.upsert_titip_order(
  p_session_id uuid,
  p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  acting_user_id uuid := auth.uid();
  target_session public.titip_sessions%rowtype;
  target_order public.orders%rowtype;
  item jsonb;
begin
  if acting_user_id is null then
    raise exception using errcode = 'P0001', message = 'AUTH_REQUIRED';
  end if;

  select *
  into target_session
  from public.titip_sessions
  where id = p_session_id
  for update;

  if target_session.id is null then
    raise exception using errcode = 'P0001', message = 'SESSION_NOT_FOUND';
  end if;

  if target_session.status <> 'OPEN'::public.session_status then
    raise exception using errcode = 'P0001', message = 'SESSION_NOT_OPEN';
  end if;

  if target_session.order_deadline <= now() then
    raise exception using errcode = 'P0001', message = 'DEADLINE_PASSED';
  end if;

  if p_items is null
    or jsonb_typeof(p_items) <> 'array'
    or jsonb_array_length(p_items) = 0 then
    raise exception using errcode = 'P0001', message = 'ORDER_ITEMS_REQUIRED';
  end if;

  select *
  into target_order
  from public.orders
  where session_id = p_session_id
    and requester_id = acting_user_id
  for update;

  if target_order.id is null then
    insert into public.orders (session_id, requester_id)
    values (p_session_id, acting_user_id)
    returning * into target_order;
  elsif target_order.status = 'CANCELLED'::public.order_status then
    raise exception using errcode = 'P0001', message = 'ORDER_CANCELLED';
  elsif target_order.status <> 'REQUESTED'::public.order_status then
    raise exception using errcode = 'P0001', message = 'ORDER_LOCKED';
  else
    delete from public.order_items
    where order_id = target_order.id;
  end if;

  for item in select value from jsonb_array_elements(p_items)
  loop
    insert into public.order_items (
      order_id,
      name,
      quantity,
      notes,
      estimated_unit_price
    )
    values (
      target_order.id,
      btrim(item ->> 'name'),
      (item ->> 'quantity')::integer,
      nullif(btrim(item ->> 'notes'), ''),
      case
        when nullif(item ->> 'estimatedUnitPrice', '') is null then null
        else (item ->> 'estimatedUnitPrice')::bigint
      end
    );
  end loop;

  insert into public.session_participants (session_id, user_id, role)
  values (p_session_id, acting_user_id, 'REQUESTER')
  on conflict (session_id, user_id) do nothing;

  perform public.refresh_titip_order_status(target_order.id);

  return target_order.id;
end;
$$;

create or replace function public.cancel_titip_order(p_order_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  acting_user_id uuid := auth.uid();
  target_order public.orders%rowtype;
  target_session public.titip_sessions%rowtype;
begin
  if acting_user_id is null then
    raise exception using errcode = 'P0001', message = 'AUTH_REQUIRED';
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

  select *
  into target_session
  from public.titip_sessions
  where id = target_order.session_id
  for update;

  if target_session.status <> 'OPEN'::public.session_status then
    raise exception using errcode = 'P0001', message = 'SESSION_NOT_OPEN';
  end if;

  if target_session.order_deadline <= now() then
    raise exception using errcode = 'P0001', message = 'DEADLINE_PASSED';
  end if;

  if target_order.status = 'CANCELLED'::public.order_status then
    raise exception using errcode = 'P0001', message = 'ORDER_CANCELLED';
  end if;

  update public.orders
  set
    status = 'CANCELLED'::public.order_status,
    delivered_at = null
  where id = p_order_id;

  update public.order_items
  set
    status = 'CANCELLED'::public.item_status,
    final_unit_price = null
  where order_id = p_order_id;
end;
$$;

create or replace function public.transition_titip_session(
  p_session_id uuid,
  p_target_status public.session_status
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  acting_user_id uuid := auth.uid();
  target_session public.titip_sessions%rowtype;
begin
  if acting_user_id is null then
    raise exception using errcode = 'P0001', message = 'AUTH_REQUIRED';
  end if;

  select *
  into target_session
  from public.titip_sessions
  where id = p_session_id
  for update;

  if target_session.id is null then
    raise exception using errcode = 'P0001', message = 'SESSION_NOT_FOUND';
  end if;

  if target_session.buyer_id <> acting_user_id then
    raise exception using errcode = 'P0001', message = 'FORBIDDEN';
  end if;

  if not (
    (target_session.status = 'OPEN'::public.session_status
      and p_target_status in (
        'CLOSED'::public.session_status,
        'CANCELLED'::public.session_status
      ))
    or (target_session.status = 'CLOSED'::public.session_status
      and p_target_status in (
        'SHOPPING'::public.session_status,
        'CANCELLED'::public.session_status
      ))
    or (target_session.status = 'SHOPPING'::public.session_status
      and p_target_status in (
        'COMPLETED'::public.session_status,
        'CANCELLED'::public.session_status
      ))
  ) then
    raise exception using errcode = 'P0001', message = 'INVALID_SESSION_TRANSITION';
  end if;

  if p_target_status = 'COMPLETED'::public.session_status then
    if exists (
      select 1
      from public.orders as session_order
      join public.order_items as item on item.order_id = session_order.id
      where session_order.session_id = p_session_id
        and item.status = 'REQUESTED'::public.item_status
    ) then
      raise exception using errcode = 'P0001', message = 'UNRESOLVED_ITEMS';
    end if;

    if exists (
      select 1
      from public.orders as session_order
      join public.order_items as item on item.order_id = session_order.id
      where session_order.session_id = p_session_id
        and item.status in (
          'PURCHASED'::public.item_status,
          'DELIVERED'::public.item_status
        )
        and item.final_unit_price is null
    ) then
      raise exception using errcode = 'P0001', message = 'FINAL_PRICE_REQUIRED';
    end if;
  end if;

  update public.titip_sessions
  set
    status = p_target_status,
    closed_at = case
      when p_target_status = 'CLOSED'::public.session_status
        then coalesce(closed_at, now())
      else closed_at
    end,
    shopping_started_at = case
      when p_target_status = 'SHOPPING'::public.session_status
        then coalesce(shopping_started_at, now())
      else shopping_started_at
    end,
    completed_at = case
      when p_target_status = 'COMPLETED'::public.session_status
        then coalesce(completed_at, now())
      else completed_at
    end,
    cancelled_at = case
      when p_target_status = 'CANCELLED'::public.session_status
        then coalesce(cancelled_at, now())
      else cancelled_at
    end
  where id = p_session_id;
end;
$$;

create or replace function public.update_titip_item(
  p_item_id uuid,
  p_target_status public.item_status,
  p_final_unit_price bigint
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  acting_user_id uuid := auth.uid();
  target_item public.order_items%rowtype;
  target_order public.orders%rowtype;
  target_session public.titip_sessions%rowtype;
  next_final_unit_price bigint;
begin
  if acting_user_id is null then
    raise exception using errcode = 'P0001', message = 'AUTH_REQUIRED';
  end if;

  select *
  into target_item
  from public.order_items
  where id = p_item_id
  for update;

  if target_item.id is null then
    raise exception using errcode = 'P0001', message = 'ITEM_NOT_FOUND';
  end if;

  select *
  into target_order
  from public.orders
  where id = target_item.order_id
  for update;

  select *
  into target_session
  from public.titip_sessions
  where id = target_order.session_id
  for update;

  if target_session.buyer_id <> acting_user_id then
    raise exception using errcode = 'P0001', message = 'FORBIDDEN';
  end if;

  if target_session.status <> 'SHOPPING'::public.session_status then
    raise exception using errcode = 'P0001', message = 'SESSION_NOT_SHOPPING';
  end if;

  if p_target_status not in (
    'PURCHASED'::public.item_status,
    'UNAVAILABLE'::public.item_status,
    'DELIVERED'::public.item_status
  ) then
    raise exception using errcode = 'P0001', message = 'INVALID_ITEM_STATUS';
  end if;

  if target_item.status in (
    'DELIVERED'::public.item_status,
    'CANCELLED'::public.item_status
  ) and p_target_status <> target_item.status then
    raise exception using errcode = 'P0001', message = 'ITEM_LOCKED';
  end if;

  if p_final_unit_price is not null and p_final_unit_price < 0 then
    raise exception using errcode = 'P0001', message = 'INVALID_FINAL_PRICE';
  end if;

  if p_target_status = 'UNAVAILABLE'::public.item_status then
    next_final_unit_price := null;
  elsif p_target_status = 'DELIVERED'::public.item_status then
    if target_item.status not in (
      'PURCHASED'::public.item_status,
      'DELIVERED'::public.item_status
    ) then
      raise exception using errcode = 'P0001', message = 'ITEM_NOT_PURCHASED';
    end if;

    next_final_unit_price := coalesce(
      p_final_unit_price,
      target_item.final_unit_price
    );

    if next_final_unit_price is null then
      raise exception using errcode = 'P0001', message = 'FINAL_PRICE_REQUIRED';
    end if;
  else
    next_final_unit_price := p_final_unit_price;
  end if;

  update public.order_items
  set
    status = p_target_status,
    final_unit_price = next_final_unit_price
  where id = p_item_id;

  perform public.refresh_titip_order_status(target_order.id);
end;
$$;

revoke all on function public.current_titip_user_id()
from public, anon, authenticated;
revoke all on function public.can_access_titip_session(uuid, uuid)
from public, anon, authenticated;
revoke all on function public.can_view_workflow_profile(uuid, uuid)
from public, anon, authenticated;
revoke all on function public.can_read_titip_order(uuid, uuid)
from public, anon, authenticated;
revoke all on function public.refresh_titip_order_status(uuid)
from public, anon, authenticated;

grant execute on function public.current_titip_user_id()
to authenticated;
grant execute on function public.can_access_titip_session(uuid, uuid)
to authenticated;
grant execute on function public.can_view_workflow_profile(uuid, uuid)
to authenticated;
grant execute on function public.can_read_titip_order(uuid, uuid)
to authenticated;

revoke all on function public.create_titip_session(
  text,
  text,
  timestamptz,
  timestamptz,
  uuid,
  text,
  text,
  text
)
from public, anon, authenticated;
revoke all on function public.upsert_titip_order(uuid, jsonb)
from public, anon, authenticated;
revoke all on function public.cancel_titip_order(uuid)
from public, anon, authenticated;
revoke all on function public.transition_titip_session(
  uuid,
  public.session_status
)
from public, anon, authenticated;
revoke all on function public.update_titip_item(
  uuid,
  public.item_status,
  bigint
)
from public, anon, authenticated;

grant execute on function public.create_titip_session(
  text,
  text,
  timestamptz,
  timestamptz,
  uuid,
  text,
  text,
  text
)
to authenticated;
grant execute on function public.upsert_titip_order(uuid, jsonb)
to authenticated;
grant execute on function public.cancel_titip_order(uuid)
to authenticated;
grant execute on function public.transition_titip_session(
  uuid,
  public.session_status
)
to authenticated;
grant execute on function public.update_titip_item(
  uuid,
  public.item_status,
  bigint
)
to authenticated;
