revoke all on table
  public.profiles,
  public.payment_accounts,
  public.titip_sessions,
  public.session_participants,
  public.orders,
  public.order_items,
  public.payment_proofs
from public, anon, authenticated;

grant select on table public.profiles to authenticated;
grant update (display_name) on table public.profiles to authenticated;

grant select, delete on table public.payment_accounts to authenticated;
grant insert (
  id,
  user_id,
  provider,
  account_number,
  account_holder_name,
  is_default
) on table public.payment_accounts to authenticated;
grant update (
  provider,
  account_number,
  account_holder_name,
  is_default
) on table public.payment_accounts to authenticated;

grant select on table
  public.titip_sessions,
  public.session_participants,
  public.orders,
  public.order_items,
  public.payment_proofs
to authenticated;

grant select, insert, update, delete on table
  public.profiles,
  public.payment_accounts,
  public.titip_sessions,
  public.session_participants,
  public.orders,
  public.order_items,
  public.payment_proofs
to service_role;

alter table public.profiles enable row level security;
alter table public.payment_accounts enable row level security;
alter table public.titip_sessions enable row level security;
alter table public.session_participants enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payment_proofs enable row level security;

create policy profiles_select_own
on public.profiles
for select
to authenticated
using ((select auth.uid()) = id);

create policy profiles_update_own
on public.profiles
for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

create policy payment_accounts_select_own
on public.payment_accounts
for select
to authenticated
using ((select auth.uid()) = user_id);

create policy payment_accounts_insert_own
on public.payment_accounts
for insert
to authenticated
with check ((select auth.uid()) = user_id);

create policy payment_accounts_update_own
on public.payment_accounts
for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy payment_accounts_delete_own
on public.payment_accounts
for delete
to authenticated
using ((select auth.uid()) = user_id);

create policy titip_sessions_select_owned
on public.titip_sessions
for select
to authenticated
using ((select auth.uid()) = buyer_id);

create policy session_participants_select_involved
on public.session_participants
for select
to authenticated
using (
  (select auth.uid()) = user_id
  or exists (
    select 1
    from public.titip_sessions
    where titip_sessions.id = session_participants.session_id
      and titip_sessions.buyer_id = (select auth.uid())
  )
);

create policy orders_select_involved
on public.orders
for select
to authenticated
using (
  (select auth.uid()) = requester_id
  or exists (
    select 1
    from public.titip_sessions
    where titip_sessions.id = orders.session_id
      and titip_sessions.buyer_id = (select auth.uid())
  )
);

create policy order_items_select_involved
on public.order_items
for select
to authenticated
using (
  exists (
    select 1
    from public.orders
    where orders.id = order_items.order_id
      and orders.requester_id = (select auth.uid())
  )
  or exists (
    select 1
    from public.orders
    join public.titip_sessions
      on titip_sessions.id = orders.session_id
    where orders.id = order_items.order_id
      and titip_sessions.buyer_id = (select auth.uid())
  )
);

create policy payment_proofs_select_involved
on public.payment_proofs
for select
to authenticated
using (
  (select auth.uid()) = uploader_id
  or exists (
    select 1
    from public.orders
    join public.titip_sessions
      on titip_sessions.id = orders.session_id
    where orders.id = payment_proofs.order_id
      and (
        orders.requester_id = (select auth.uid())
        or titip_sessions.buyer_id = (select auth.uid())
      )
  )
);
