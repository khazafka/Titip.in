create schema if not exists extensions;

create extension if not exists pgcrypto with schema extensions;

create type public.session_status as enum (
  'OPEN',
  'CLOSED',
  'SHOPPING',
  'COMPLETED',
  'CANCELLED'
);

create type public.order_status as enum (
  'REQUESTED',
  'PARTIALLY_PURCHASED',
  'PURCHASED',
  'UNAVAILABLE',
  'DELIVERED',
  'CANCELLED'
);

create type public.item_status as enum (
  'REQUESTED',
  'PURCHASED',
  'UNAVAILABLE',
  'DELIVERED',
  'CANCELLED'
);

create type public.payment_status as enum (
  'UNPAID',
  'PROOF_SUBMITTED',
  'PROOF_REJECTED',
  'PAID'
);
