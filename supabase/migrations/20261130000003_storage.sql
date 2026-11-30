-- Storage buckets
-- customer-private : customer photos & references. Private; access via short-lived signed URLs only.
-- wedding-public   : approved assets copied here for published sites. Public read.
-- deliverables     : PDFs, videos, QR files. Private; signed download links.
-- studio-assets    : template previews, marketing imagery. Public read.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('customer-private', 'customer-private', false, 10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'audio/mpeg', 'application/pdf']),
  ('wedding-public', 'wedding-public', true, 10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'audio/mpeg']),
  ('deliverables', 'deliverables', false, 209715200,
    array['application/pdf', 'video/mp4', 'image/png', 'image/svg+xml']),
  ('studio-assets', 'studio-assets', true, 10485760,
    array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml'])
on conflict (id) do nothing;

-- Admin full access to all Wediza buckets. Uploads from customers go through the server (service role).
create policy wediza_admin_all on storage.objects
  for all to authenticated
  using (bucket_id in ('customer-private', 'wedding-public', 'deliverables', 'studio-assets') and public.is_admin())
  with check (bucket_id in ('customer-private', 'wedding-public', 'deliverables', 'studio-assets') and public.is_admin());

-- Public buckets are readable through the public CDN URL (bucket.public = true); no anon select policy
-- is added, so listing objects via the API stays blocked.
