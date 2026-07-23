create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null
    check (
      display_name = btrim(display_name)
      and char_length(display_name) between 1 and 100
    ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.payment_accounts (
  id uuid primary key default extensions.gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  provider text not null
    check (
      provider = btrim(provider)
      and char_length(provider) between 1 and 50
    ),
  account_number text not null
    check (
      account_number = btrim(account_number)
      and char_length(account_number) between 1 and 50
    ),
  account_holder_name text not null
    check (
      account_holder_name = btrim(account_holder_name)
      and char_length(account_holder_name) between 1 and 100
    ),
  is_default boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.titip_sessions (
  id uuid primary key default extensions.gen_random_uuid(),
  buyer_id uuid not null references public.profiles (id) on delete restrict,
  destination text not null
    check (
      destination = btrim(destination)
      and char_length(destination) between 1 and 150
    ),
  description text
    check (description is null or char_length(description) <= 500),
  order_deadline timestamptz not null,
  estimated_departure_at timestamptz,
  status public.session_status not null
    default 'OPEN'::public.session_status,
  payment_provider_snapshot text not null
    check (
      payment_provider_snapshot = btrim(payment_provider_snapshot)
      and char_length(payment_provider_snapshot) between 1 and 50
    ),
  payment_account_number_snapshot text not null
    check (
      payment_account_number_snapshot = btrim(payment_account_number_snapshot)
      and char_length(payment_account_number_snapshot) between 1 and 50
    ),
  payment_account_holder_snapshot text not null
    check (
      payment_account_holder_snapshot = btrim(payment_account_holder_snapshot)
      and char_length(payment_account_holder_snapshot) between 1 and 100
    ),
  closed_at timestamptz,
  shopping_started_at timestamptz,
  completed_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.session_participants (
  id uuid primary key default extensions.gen_random_uuid(),
  session_id uuid not null
    references public.titip_sessions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null check (role in ('BUYER', 'REQUESTER')),
  joined_at timestamptz not null default now(),
  unique (session_id, user_id)
);

create table public.orders (
  id uuid primary key default extensions.gen_random_uuid(),
  session_id uuid not null
    references public.titip_sessions (id) on delete cascade,
  requester_id uuid not null
    references public.profiles (id) on delete restrict,
  status public.order_status not null
    default 'REQUESTED'::public.order_status,
  payment_status public.payment_status not null
    default 'UNPAID'::public.payment_status,
  payment_rejection_reason text
    check (
      payment_rejection_reason is null
      or char_length(payment_rejection_reason) <= 500
    ),
  delivered_at timestamptz,
  payment_confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (session_id, requester_id)
);

create table public.order_items (
  id uuid primary key default extensions.gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  name text not null
    check (name = btrim(name) and char_length(name) between 1 and 100),
  quantity integer not null check (quantity between 1 and 20),
  notes text check (notes is null or char_length(notes) <= 300),
  estimated_unit_price bigint
    check (
      estimated_unit_price is null
      or estimated_unit_price >= 0
    ),
  final_unit_price bigint
    check (final_unit_price is null or final_unit_price >= 0),
  status public.item_status not null
    default 'REQUESTED'::public.item_status,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.payment_proofs (
  id uuid primary key default extensions.gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  uploader_id uuid not null
    references public.profiles (id) on delete restrict,
  storage_path text not null
    check (char_length(btrim(storage_path)) between 1 and 1024),
  mime_type text not null
    check (mime_type in ('image/jpeg', 'image/png', 'image/webp')),
  size_bytes bigint not null check (size_bytes between 1 and 5242880),
  is_active boolean not null default true,
  submitted_at timestamptz not null default now(),
  rejected_at timestamptz,
  verified_at timestamptz,
  verified_by uuid references public.profiles (id) on delete restrict
);

create unique index payment_accounts_one_default_per_user
  on public.payment_accounts (user_id)
  where is_default;

create unique index payment_proofs_one_active_per_order
  on public.payment_proofs (order_id)
  where is_active;

create index titip_sessions_buyer_id_idx
  on public.titip_sessions (buyer_id);

create index session_participants_user_id_idx
  on public.session_participants (user_id);

create index orders_requester_id_idx
  on public.orders (requester_id);

create index order_items_order_id_idx
  on public.order_items (order_id);

create index payment_proofs_uploader_id_idx
  on public.payment_proofs (uploader_id);
