alter table public.scheme_requests
  alter column user_id drop not null;

alter table public.scheme_requests
  add column if not exists guest_access_token_hash text;

alter table public.scheme_requests
  add constraint scheme_requests_user_or_guest_check
  check (
    (user_id is not null and guest_access_token_hash is null)
    or (user_id is null and guest_access_token_hash is not null)
  );

alter table public.scheme_payment_transactions
  alter column user_id drop not null;
