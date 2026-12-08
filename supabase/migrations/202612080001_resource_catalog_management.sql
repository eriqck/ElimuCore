alter table public.resources
  add column if not exists cover_image_path text;

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'resource-covers',
  'resource-covers',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "admins can read all resources" on public.resources;
create policy "admins can read all resources"
on public.resources
for select
to authenticated
using (
  exists (
    select 1
    from public.profiles
    where public.profiles.id = auth.uid()
      and public.profiles.role = 'admin'
  )
);

drop policy if exists "admins can read all resource files" on public.resource_files;
create policy "admins can read all resource files"
on public.resource_files
for select
to authenticated
using (
  exists (
    select 1
    from public.profiles
    where public.profiles.id = auth.uid()
      and public.profiles.role = 'admin'
  )
);

drop policy if exists "admins can insert resource files" on public.resource_files;
create policy "admins can insert resource files"
on public.resource_files
for insert
to authenticated
with check (
  exists (
    select 1
    from public.profiles
    where public.profiles.id = auth.uid()
      and public.profiles.role = 'admin'
  )
  and exists (
    select 1
    from public.resources
    where public.resources.id = resource_id
  )
);

drop policy if exists "admins can delete resource files" on public.resource_files;
create policy "admins can delete resource files"
on public.resource_files
for delete
to authenticated
using (
  exists (
    select 1
    from public.profiles
    where public.profiles.id = auth.uid()
      and public.profiles.role = 'admin'
  )
);

drop policy if exists "admins can upload resource files" on storage.objects;
create policy "admins can upload resource files"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'resource-files'
  and exists (
    select 1
    from public.profiles
    where public.profiles.id = auth.uid()
      and public.profiles.role = 'admin'
  )
);

drop policy if exists "admins can delete resource files" on storage.objects;
create policy "admins can delete resource files"
on storage.objects
for delete
to authenticated
using (
  bucket_id in ('resource-files', 'resource-covers')
  and exists (
    select 1
    from public.profiles
    where public.profiles.id = auth.uid()
      and public.profiles.role = 'admin'
  )
);

drop policy if exists "admins can upload resource covers" on storage.objects;
create policy "admins can upload resource covers"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'resource-covers'
  and exists (
    select 1
    from public.profiles
    where public.profiles.id = auth.uid()
      and public.profiles.role = 'admin'
  )
);
