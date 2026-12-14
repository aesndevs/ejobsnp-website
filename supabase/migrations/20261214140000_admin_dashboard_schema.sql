-- Admin dashboard schema for the E-Jobs Nepal site (Supabase project fdqrrzfavbzfrkqquced, Mumbai).
-- Originally built on a Sydney project (aznhlbilykoephxkjsbp) and recreated here to be closer to Nepal.
-- Already applied to the project; kept here so the database can be recreated.
-- The 12 WordPress posts were imported separately, once (first from WordPress, then copied from the Sydney project).

-- Admin accounts: a signed-in user is an admin only if listed here.
-- No policies on purpose: admins are managed from the Supabase dashboard or SQL only.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

-- The admin check lives in a schema the API doesn't expose, so it can't be called via /rest/v1/rpc
create schema if not exists private;
grant usage on schema private to anon, authenticated;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke execute on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Blog posts. "path" keeps the WordPress URL shape: /YYYY/MM/DD/slug/
create table public.posts (
  id bigint generated always as identity primary key,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 200),
  path text not null unique check (path ~ '^/\d{4}/\d{2}/\d{2}/[a-z0-9-]+/$'),
  title text not null check (char_length(title) between 1 and 300),
  excerpt text not null default '' check (char_length(excerpt) <= 1000),
  content_html text not null default '',
  cover_image_url text,
  cover_image_alt text not null default '',
  category text not null default 'Uncategorized',
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  seo_title text,
  seo_description text,
  wordpress_id bigint unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status = 'draft' or published_at is not null)
);
create index posts_published_idx on public.posts (status, published_at desc);
create trigger posts_updated_at before update on public.posts
  for each row execute function public.set_updated_at();

-- Job listings
create table public.jobs (
  id bigint generated always as identity primary key,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(slug) <= 200),
  title text not null check (char_length(title) between 1 and 200),
  company text,
  location text not null default 'Kathmandu, Nepal',
  employment_type text not null default 'Full-time'
    check (employment_type in ('Full-time', 'Part-time', 'Contract', 'Temporary', 'Internship')),
  work_mode text not null default 'On-site' check (work_mode in ('On-site', 'Remote', 'Hybrid')),
  sector text,
  salary text,
  summary text not null default '' check (char_length(summary) <= 500),
  description_html text not null default '',
  apply_url text,
  status text not null default 'draft' check (status in ('draft', 'open', 'closed')),
  closes_on date,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index jobs_status_idx on public.jobs (status, published_at desc);
create trigger jobs_updated_at before update on public.jobs
  for each row execute function public.set_updated_at();

-- Contact form messages
create table public.messages (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) between 3 and 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  subject text not null default '' check (char_length(subject) <= 200),
  message text not null check (char_length(message) between 10 and 5000),
  status text not null default 'new' check (status in ('new', 'read', 'archived')),
  created_at timestamptz not null default now()
);
create index messages_inbox_idx on public.messages (status, created_at desc);

alter table public.posts enable row level security;
alter table public.jobs enable row level security;
alter table public.messages enable row level security;

-- Table privileges for the API roles (this project doesn't grant them by default).
-- Row-level policies below still decide which rows each role can see or change.
grant select on public.posts, public.jobs to anon, authenticated;
grant insert, update, delete on public.posts, public.jobs to authenticated;
grant select, delete on public.messages to authenticated;
revoke insert, update on public.messages from anon, authenticated;
grant insert (name, email, subject, message) on public.messages to anon, authenticated;
grant update (status) on public.messages to authenticated;

-- Posts: everyone reads published posts; admins read and write everything
create policy "Published posts are public" on public.posts
  for select to anon, authenticated
  using ((status = 'published' and published_at <= now()) or (select private.is_admin()));
create policy "Admins add posts" on public.posts
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admins edit posts" on public.posts
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins delete posts" on public.posts
  for delete to authenticated using ((select private.is_admin()));

-- Jobs: everyone reads open jobs; admins read and write everything
create policy "Open jobs are public" on public.jobs
  for select to anon, authenticated
  using (status = 'open' or (select private.is_admin()));
create policy "Admins add jobs" on public.jobs
  for insert to authenticated with check ((select private.is_admin()));
create policy "Admins edit jobs" on public.jobs
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins delete jobs" on public.jobs
  for delete to authenticated using ((select private.is_admin()));

-- Messages: anyone can send one (only the four form columns); only admins can read or manage them
create policy "Anyone can send a message" on public.messages
  for insert to anon, authenticated with check (status = 'new');
create policy "Admins read messages" on public.messages
  for select to authenticated using ((select private.is_admin()));
create policy "Admins update messages" on public.messages
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "Admins delete messages" on public.messages
  for delete to authenticated using ((select private.is_admin()));

-- Public bucket for blog and job images; only admins can upload, list, replace or delete files
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('blog-images', 'blog-images', true, 5242880,
        array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif']);

create policy "Admins list images" on storage.objects
  for select to authenticated using (bucket_id = 'blog-images' and (select private.is_admin()));
create policy "Admins upload images" on storage.objects
  for insert to authenticated with check (bucket_id = 'blog-images' and (select private.is_admin()));
create policy "Admins replace images" on storage.objects
  for update to authenticated using (bucket_id = 'blog-images' and (select private.is_admin()));
create policy "Admins delete images" on storage.objects
  for delete to authenticated using (bucket_id = 'blog-images' and (select private.is_admin()));

-- Lets the site check "is the signed-in user an admin?" without exposing who else is
grant select on public.admins to authenticated;
create policy "Users see their own admin row" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

-- "Publish now" uses the database's own clock, so a post is never briefly in the future
-- (and hidden) because the web server's clock runs a little ahead
create or replace function public.set_post_published_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'published' and new.published_at is null then
    new.published_at = now();
  end if;
  return new;
end;
$$;

create trigger posts_published_at before insert or update on public.posts
  for each row execute function public.set_post_published_at();
