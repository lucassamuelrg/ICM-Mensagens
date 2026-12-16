create extension if not exists pg_trgm;

create table public.igrejas (
  id uuid primary key default gen_random_uuid(),
  nome text not null unique,
  bairro text not null,
  cidade text not null default 'Belo Horizonte',
  uf char(2) not null default 'MG',
  ativo boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.igrejas (nome, bairro) values
  ('ICM Santa Efigênia', 'Santa Efigênia'),
  ('ICM Paraíso', 'Paraíso');

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  avatar_url text,
  is_admin boolean not null default false,
  status text not null default 'pending' check (status in ('pending','approved','blocked')),
  church_id uuid references public.igrejas(id) on delete restrict,
  church_selected_at timestamptz,
  requested_at timestamptz not null default now(),
  approved_at timestamptz,
  approved_by uuid references public.users(id)
);

create table public.themes (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  color text,
  is_active boolean not null default true,
  created_by uuid references public.users(id),
  created_at timestamptz not null default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.users(id),
  title text,
  summary text not null,
  body text not null,
  keywords text[] not null default '{}',
  is_public boolean not null default false,
  published_at timestamptz,
  reference text not null,
  reference_book text not null,
  reference_book_name text not null,
  reference_chapter int not null,
  reference_verse_start int not null,
  reference_verse_end int,
  preached_at date,
  search_vector tsvector generated always as (
    setweight(to_tsvector('portuguese', coalesce(title,'')), 'A') ||
    setweight(to_tsvector('portuguese', coalesce(summary,'')), 'A') ||
    setweight(to_tsvector('portuguese', coalesce(array_to_string(keywords,' '),'')), 'B') ||
    setweight(to_tsvector('portuguese', coalesce(reference,'')), 'B') ||
    setweight(to_tsvector('portuguese', body), 'C')
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references public.users(id)
);

create index messages_search_idx on public.messages using gin (search_vector);
create index messages_keywords_idx on public.messages using gin (keywords);
create index messages_public_idx on public.messages (is_public, created_at desc) where is_public;
create index messages_author_idx on public.messages (author_id);

create table public.message_verses (
  message_id uuid references public.messages(id) on delete cascade,
  book_id text not null,
  chapter int not null,
  verse int not null,
  primary key (message_id, book_id, chapter, verse)
);

create table public.message_themes (
  message_id uuid references public.messages(id) on delete cascade,
  theme_id uuid references public.themes(id) on delete restrict,
  primary key (message_id, theme_id)
);

create table public.message_usages (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.messages(id) on delete cascade,
  user_id uuid not null references public.users(id) on delete restrict,
  church_id uuid not null references public.igrejas(id) on delete restrict,
  used_on date not null default current_date,
  note text check (char_length(note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  cancelled_at timestamptz
);

create unique index message_usages_unique
  on public.message_usages (message_id, church_id, used_on)
  where cancelled_at is null;

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references public.messages(id) on delete cascade,
  reporter_id uuid not null references public.users(id),
  reason text not null check (char_length(reason) between 10 and 2000),
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  resolution_note text,
  resolved_by uuid references public.users(id),
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  unique (message_id, reporter_id)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('report_created','report_resolved')),
  report_id uuid references public.reports(id) on delete cascade,
  message_id uuid references public.messages(id) on delete cascade,
  title text not null,
  body text,
  created_at timestamptz not null default now()
);

create table public.message_revisions (
  id bigserial primary key,
  message_id uuid not null references public.messages(id) on delete cascade,
  changed_by uuid not null references public.users(id),
  changed_at timestamptz not null default now(),
  snapshot jsonb not null
);

insert into public.themes (name, slug) values
  ('Salvação', 'salvacao'),
  ('Comunhão', 'comunhao'),
  ('Renovo', 'renovo'),
  ('Transformação de vida', 'transformacao-de-vida'),
  ('Louvor', 'louvor'),
  ('Fé', 'fe'),
  ('Oração', 'oracao'),
  ('Família', 'familia'),
  ('Gratidão', 'gratidao'),
  ('Esperança', 'esperanca');

create or replace function public.is_approved()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users
    where id = auth.uid() and status = 'approved'
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.users
    where id = auth.uid() and is_admin and status = 'approved'
  );
$$;

create view public.messages_visible
with (security_invoker = true) as
select
  m.id, m.title, m.summary, m.body, m.keywords,
  m.reference, m.reference_book, m.reference_book_name,
  m.reference_chapter, m.reference_verse_start, m.reference_verse_end,
  m.preached_at, m.is_public, m.published_at, m.created_at, m.updated_at,
  (m.author_id = auth.uid()) as is_mine,
  (m.author_id = auth.uid() or public.is_admin()) as can_edit,
  (m.author_id = auth.uid() or public.is_admin()) as can_delete,
  (m.author_id = auth.uid() or public.is_admin()) as can_change_visibility,
  case when public.is_admin() then m.author_id end as author_id
from public.messages m
where public.is_admin()
   or m.author_id = auth.uid()
   or (m.is_public and public.is_approved());

revoke all on public.messages from authenticated;
grant select on public.messages_visible to authenticated;

create or replace function public.top_keywords()
returns table (keyword text, total bigint)
language sql
stable
security invoker
as $$
  select k, count(*) from public.messages_visible m, unnest(m.keywords) k
  group by k order by 2 desc limit 8;
$$;

create or replace function public.usage_by_church(p_from date, p_to date)
returns table (church_id uuid, church_name text, total bigint)
language sql
stable
security invoker
as $$
  select i.id, i.nome, count(u.id)
  from public.igrejas i
  left join public.message_usages u
    on u.church_id = i.id and u.cancelled_at is null
   and u.used_on between p_from and p_to
  group by i.id, i.nome
  order by 3 desc;
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger messages_updated_at
  before update on public.messages
  for each row execute function public.set_updated_at();

create trigger message_usages_updated_at
  before update on public.message_usages
  for each row execute function public.set_updated_at();

create or replace function public.messages_published_at()
returns trigger
language plpgsql
as $$
begin
  if new.is_public = true and (old.is_public = false or old is null) and new.published_at is null then
    new.published_at := now();
  end if;
  return new;
end;
$$;

create trigger messages_set_published_at
  before insert or update of is_public on public.messages
  for each row execute function public.messages_published_at();

create or replace function public.users_church_selected_at()
returns trigger
language plpgsql
as $$
begin
  if new.church_id is not null and old.church_id is null then
    new.church_selected_at := now();
  end if;
  return new;
end;
$$;

create trigger users_set_church_selected_at
  before update of church_id on public.users
  for each row execute function public.users_church_selected_at();

create or replace function public.log_message_revision()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.message_revisions (message_id, changed_by, snapshot)
  values (old.id, auth.uid(), to_jsonb(old));
  return new;
end;
$$;

create trigger messages_revision_audit
  after update on public.messages
  for each row execute function public.log_message_revision();

create or replace function public.notify_report_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.notifications (type, report_id, message_id, title, body)
  values (
    'report_created',
    new.id,
    new.message_id,
  'Nova denúncia de mensagem',
  left(new.reason, 200)
  );
  return new;
end;
$$;

create trigger reports_create_notification
  after insert on public.reports
  for each row execute function public.notify_report_created();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  existing_count bigint;
begin
  select count(*) into existing_count from public.users;

  insert into public.users (
    id, email, full_name, avatar_url, is_admin, status, requested_at, approved_at
  ) values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture'),
    existing_count = 0,
    case when existing_count = 0 then 'approved' else 'pending' end,
    now(),
    case when existing_count = 0 then now() else null end
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.igrejas enable row level security;
alter table public.users enable row level security;
alter table public.themes enable row level security;
alter table public.messages enable row level security;
alter table public.message_verses enable row level security;
alter table public.message_themes enable row level security;
alter table public.message_usages enable row level security;
alter table public.reports enable row level security;
alter table public.notifications enable row level security;
alter table public.message_revisions enable row level security;

create policy igrejas_select on public.igrejas
  for select to authenticated using (public.is_approved());

create policy igrejas_admin on public.igrejas
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy users_select_own on public.users
  for select to authenticated using (id = auth.uid() or public.is_admin());

create policy users_update_admin on public.users
  for update to authenticated
  using (public.is_admin())
  with check (
    public.is_admin()
    and (id <> auth.uid() or (is_admin = (select u.is_admin from public.users u where u.id = auth.uid())))
  );

create policy themes_select on public.themes
  for select to authenticated using (public.is_approved());

create policy themes_admin on public.themes
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy messages_select on public.messages
  for select to authenticated
  using (
    public.is_admin()
    or author_id = auth.uid()
    or (is_public and public.is_approved())
  );

create policy messages_insert on public.messages
  for insert to authenticated
  with check (author_id = auth.uid() and public.is_approved());

create policy messages_update on public.messages
  for update to authenticated
  using (author_id = auth.uid() or public.is_admin())
  with check (author_id = auth.uid() or public.is_admin());

create policy messages_delete on public.messages
  for delete to authenticated
  using (author_id = auth.uid() or public.is_admin());

create policy message_verses_all on public.message_verses
  for all to authenticated
  using (
    exists (
      select 1 from public.messages m
      where m.id = message_id
        and (public.is_admin() or m.author_id = auth.uid() or (m.is_public and public.is_approved()))
    )
  )
  with check (
    exists (
      select 1 from public.messages m
      where m.id = message_id and (m.author_id = auth.uid() or public.is_admin())
    )
  );

create policy message_themes_all on public.message_themes
  for all to authenticated
  using (
    exists (
      select 1 from public.messages m
      where m.id = message_id
        and (public.is_admin() or m.author_id = auth.uid() or (m.is_public and public.is_approved()))
    )
  )
  with check (
    exists (
      select 1 from public.messages m
      where m.id = message_id and (m.author_id = auth.uid() or public.is_admin())
    )
  );

create policy message_usages_select on public.message_usages
  for select to authenticated
  using (
    exists (
      select 1 from public.messages_visible mv
      where mv.id = message_id
    )
  );

create policy message_usages_insert on public.message_usages
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and public.is_approved()
    and exists (select 1 from public.messages_visible mv where mv.id = message_id)
  );

create policy message_usages_update on public.message_usages
  for update to authenticated
  using (user_id = auth.uid() or public.is_admin())
  with check (user_id = auth.uid() or public.is_admin());

create policy message_usages_delete on public.message_usages
  for delete to authenticated
  using (user_id = auth.uid() or public.is_admin());

create policy reports_insert on public.reports
  for insert to authenticated
  with check (
    reporter_id = auth.uid()
    and public.is_approved()
    and exists (select 1 from public.messages_visible mv where mv.id = message_id and not mv.is_mine)
  );

create policy reports_admin on public.reports
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy notifications_admin on public.notifications
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy message_revisions_admin on public.message_revisions
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant execute on function public.is_approved() to authenticated;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.top_keywords() to authenticated;
grant execute on function public.usage_by_church(date, date) to authenticated;