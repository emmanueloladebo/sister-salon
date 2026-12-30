-- Run this once in the Supabase SQL Editor to create the public image upload bucket.
-- Max size: 10 MB (10485760 bytes). Allows JPEG, PNG, WebP, GIF, and iPhone HEIC/HEIF.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'media',
  'media',
  true,
  10485760,
  array[
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/heic',
    'image/heif'
  ]
)
on conflict (id) do update set
  public = true,
  file_size_limit = 10485760,
  allowed_mime_types = array[
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/gif',
    'image/heic',
    'image/heif'
  ];

-- Allow public read access so website visitors can see uploaded product/service photos.
drop policy if exists "Public read media" on storage.objects;
create policy "Public read media"
  on storage.objects for select
  using (bucket_id = 'media');

-- Uploads and deletes happen through the server route (/api/admin/upload)
-- using the service_role key, so no public insert/delete policy is needed.
