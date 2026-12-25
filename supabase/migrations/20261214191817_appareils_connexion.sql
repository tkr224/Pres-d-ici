create table if not exists public.appareils (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  empreinte text not null,
  libelle text not null default '',
  premier_vu timestamptz not null default now(),
  dernier_vu timestamptz not null default now(),
  unique (user_id, empreinte)
);
alter table public.appareils enable row level security;
create policy "appareils_lecture_soi" on public.appareils for select to authenticated using (user_id = (select auth.uid()));
alter table public.profiles add column if not exists bienvenue_envoyee boolean not null default false;