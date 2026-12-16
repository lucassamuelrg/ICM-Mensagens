create or replace function public.top_keywords()
returns table (keyword text, total bigint)
language sql
stable
security invoker
as $$
  select k as keyword, count(*) as total
  from public.messages_visible m, unnest(m.keywords) k
  group by k
  order by 2 desc
  limit 8;
$$;

drop view if exists public.messages_visible;

create view public.messages_visible
with (security_invoker = true) as
select
  m.id, m.title, m.summary, m.body, m.keywords,
  m.reference, m.reference_book, m.reference_book_name,
  m.reference_chapter, m.reference_verse_start, m.reference_verse_end,
  m.preached_at, m.is_public, m.published_at, m.created_at, m.updated_at,
  m.search_vector,
  (m.author_id = auth.uid()) as is_mine,
  (m.author_id = auth.uid() or public.is_admin()) as can_edit,
  (m.author_id = auth.uid() or public.is_admin()) as can_delete,
  (m.author_id = auth.uid() or public.is_admin()) as can_change_visibility,
  case when public.is_admin() then m.author_id end as author_id
from public.messages m
where public.is_admin()
   or m.author_id = auth.uid()
   or (m.is_public and public.is_approved());

grant select on public.messages_visible to authenticated;