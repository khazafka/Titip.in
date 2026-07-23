create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger payment_accounts_set_updated_at
before update on public.payment_accounts
for each row execute function public.set_updated_at();

create trigger titip_sessions_set_updated_at
before update on public.titip_sessions
for each row execute function public.set_updated_at();

create trigger orders_set_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

create trigger order_items_set_updated_at
before update on public.order_items
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  metadata_name text;
  fallback_name text;
  resolved_name text;
begin
  metadata_name := btrim(
    regexp_replace(
      coalesce(new.raw_user_meta_data ->> 'display_name', ''),
      '[[:cntrl:]]',
      '',
      'g'
    )
  );

  fallback_name := btrim(
    regexp_replace(
      coalesce(split_part(new.email, '@', 1), ''),
      '[[:cntrl:]]',
      '',
      'g'
    )
  );

  resolved_name := case
    when char_length(metadata_name) between 1 and 100
      then metadata_name
    when char_length(fallback_name) between 1 and 100
      then fallback_name
    else 'Pengguna'
  end;

  insert into public.profiles (id, display_name)
  values (new.id, resolved_name);

  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

revoke execute on function public.set_updated_at()
from public, anon, authenticated;

revoke execute on function public.handle_new_user()
from public, anon, authenticated;
