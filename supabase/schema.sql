create table if not exists public.shopping_stores (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.shopping_stores enable row level security;

drop policy if exists "Users read own shopping store" on public.shopping_stores;
create policy "Users read own shopping store"
  on public.shopping_stores for select
  using ((select auth.uid()) = user_id);

drop policy if exists "Users insert own shopping store" on public.shopping_stores;
create policy "Users insert own shopping store"
  on public.shopping_stores for insert
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users update own shopping store" on public.shopping_stores;
create policy "Users update own shopping store"
  on public.shopping_stores for update
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
