# Admin resource workflow

The admin overview is available at `/admin`; resource drafts are created at
`/admin/upload`. Both routes require a signed-in profile whose role is `admin`.
The upload action validates the selected grade, learning area, and resource
category before creating an unpublished premium resource.

## Initial admin account

Create and verify `mnjoroge468@gmail.com` through a trusted Supabase Auth
operator account. Then run this in the Supabase SQL Editor to assign the
database role:

```sql
do $$
declare
  updated_profiles integer;
begin
  update public.profiles
  set role = 'admin'
  where lower(email) = lower('mnjoroge468@gmail.com');

  get diagnostics updated_profiles = row_count;
  if updated_profiles <> 1 then
    raise exception 'Expected one admin profile; updated % rows', updated_profiles;
  end if;
end;
$$;
```

The application grants admin access only when the authenticated user's
`profiles.role` is `admin`. Do not grant the role based only on an unverified
signup email.

The admin queries and draft insert use the server-only Supabase service-role
client. Keep `SUPABASE_SERVICE_ROLE_KEY` on the server and never expose it to
client-side code. The profile-role migration prevents users from changing
their own role through the profile update policy. Assign or revoke admin roles
only through a trusted operator process.

Drafts use the existing `resources` table and remain unpublished until reviewed.
Approve drafts from `/admin/upload`; manage published and unpublished materials
from `/admin/resources`. Each material can be edited there, including its
description, cover image, and PDF attachments. Apply
`202612080001_resource_catalog_management.sql` before using cover uploads or
the admin PDF manager.
