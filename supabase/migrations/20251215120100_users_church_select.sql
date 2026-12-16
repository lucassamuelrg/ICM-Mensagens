create policy users_choose_church on public.users
  for update to authenticated
  using (
    id = auth.uid()
    and status = 'approved'
    and church_id is null
  )
  with check (
    id = auth.uid()
    and church_id is not null
  );