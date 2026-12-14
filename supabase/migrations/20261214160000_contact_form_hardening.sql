-- Contact form hardening, found in security testing.
-- Visitors can insert messages straight through the database API (not only through the site's
-- contact route), so these rules live in the database itself.

-- Same email rule as the site: no spaces, quotes, angle brackets, "?" or "&"
alter table public.messages drop constraint if exists messages_email_check;
alter table public.messages add constraint messages_email_check check (
  char_length(email) <= 254
  and email ~ '^[A-Za-z0-9._%+''-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$'
);

-- Flood limit: at most 5 messages an hour from one email address, and 30 in 10 minutes overall,
-- so a script can't fill the inbox or the database
create or replace function public.limit_message_rate()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.messages
      where lower(email) = lower(new.email) and created_at > now() - interval '1 hour') >= 5 then
    raise exception 'Too many messages from this address. Please try again later.'
      using errcode = 'P0001', hint = 'rate_limited';
  end if;
  if (select count(*) from public.messages where created_at > now() - interval '10 minutes') >= 30 then
    raise exception 'Too many messages right now. Please try again later.'
      using errcode = 'P0001', hint = 'rate_limited';
  end if;
  return new;
end;
$$;
revoke execute on function public.limit_message_rate() from public, anon, authenticated;

create trigger messages_rate_limit before insert on public.messages
  for each row execute function public.limit_message_rate();

create index if not exists messages_email_recent_idx on public.messages (lower(email), created_at desc);
