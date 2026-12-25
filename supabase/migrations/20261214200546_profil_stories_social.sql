
-- Profil
alter table public.profiles add column if not exists username_change_le timestamptz;
alter table public.profiles add column if not exists pros_masques uuid[] not null default '{}';
alter table public.profiles add column if not exists parrain_id uuid references public.profiles(id) on delete set null;

-- Pro enrichi
alter table public.pros add column if not exists banniere text;
alter table public.pros add column if not exists liens jsonb not null default '{}'::jsonb;
alter table public.pros add column if not exists bloques uuid[] not null default '{}';

-- Le nom d'utilisateur ne se change que par la fonction dédiée
create or replace function public.proteger_profil() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if not public.est_admin() and coalesce(current_setting('app.systeme', true),'') <> 'oui' then
    new.role := old.role; new.solde := old.solde; new.absences := old.absences; new.suspendu := old.suspendu; new.email := old.email; new.pro_id := old.pro_id;
    new.username := old.username; new.username_change_le := old.username_change_le; new.parrain_id := old.parrain_id; new.bienvenue_envoyee := old.bienvenue_envoyee;
  end if;
  return new;
end $$;

create or replace function public.changer_username(u text) returns text language plpgsql security definer set search_path to '' as $$
declare moi uuid := auth.uid(); d timestamptz; v text := lower(trim(u));
begin
  if moi is null then return 'Connecte-toi d’abord.'; end if;
  if v !~ '^[a-z0-9_.]{3,20}$' then return 'Entre 3 et 20 caractères : lettres, chiffres, _ et . seulement.'; end if;
  select username_change_le into d from public.profiles where id = moi;
  if d is not null and d > now() - interval '14 days' then return 'Tu pourras le changer le ' || to_char(d + interval '14 days', 'DD/MM/YYYY') || '.'; end if;
  if exists (select 1 from public.profiles where lower(username) = v and id <> moi) then return 'Ce nom d’utilisateur est déjà pris.'; end if;
  perform set_config('app.systeme', 'oui', true);
  update public.profiles set username = v, username_change_le = now() where id = moi;
  return null;
end $$;
revoke all on function public.changer_username(text) from public, anon;
grant execute on function public.changer_username(text) to authenticated;

-- Email : on garde profiles.email aligné avec le compte
create or replace function public.sync_email() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if new.email is distinct from old.email then
    perform set_config('app.systeme', 'oui', true);
    update public.profiles set email = new.email where id = new.id;
  end if;
  return new;
end $$;
drop trigger if exists sync_email on auth.users;
create trigger sync_email after update of email on auth.users for each row execute function public.sync_email();
revoke all on function public.sync_email() from public, anon, authenticated;

-- Parrainage : le parrain est lu dans les métadonnées d'inscription
create or replace function public.nouvel_utilisateur() returns trigger language plpgsql security definer set search_path to '' as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb); par uuid;
begin
  select id into par from public.profiles where lower(username) = lower(nullif(m->>'parrain','')) limit 1;
  insert into public.profiles (id, email, prenom, nom, username, tel, quartier, role, parrain_id)
  values (new.id, new.email, coalesce(m->>'prenom', m->>'given_name', ''), coalesce(m->>'nom', m->>'family_name', ''),
    coalesce(nullif(m->>'username',''), split_part(new.email,'@',1) || substr(new.id::text,1,4)), coalesce(m->>'tel',''), coalesce(m->>'quartier',''),
    case when lower(new.email) = 'tunkaracelso@gmail.com' then 'admin' else 'client' end, par);
  insert into public.notifs (user_id, icone, titre, texte) values (new.id, 'hand', 'Bienvenue sur Près d’ici', 'Trouve un pro près de chez toi.');
  if par is not null then
    insert into public.notifs (user_id, icone, titre, texte) values (par, 'gift', 'Ton ami t’a rejoint', coalesce(nullif(m->>'prenom',''), 'Quelqu’un') || ' s’est inscrit avec ton lien.');
  end if;
  return new;
end $$;

create or replace function public.mes_filleuls() returns integer language sql security definer set search_path to '' stable as $$
  select count(*)::int from public.profiles where parrain_id = auth.uid();
$$;
revoke all on function public.mes_filleuls() from public, anon;
grant execute on function public.mes_filleuls() to authenticated;

-- Appareils : chacun peut retirer les siens
create policy "appareils_suppr_soi" on public.appareils for delete to authenticated using (user_id = (select auth.uid()));

-- Stories
create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  pro_id uuid not null references public.pros(id) on delete cascade,
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  media text not null,
  type text not null default 'photo' check (type in ('photo','video')),
  legende text not null default '',
  a_la_une boolean not null default false,
  masquee boolean not null default false,
  created_at timestamptz not null default now(),
  expire_le timestamptz not null default now() + interval '24 hours'
);
create index if not exists stories_pro on public.stories (pro_id, created_at desc);
alter table public.stories enable row level security;
create policy "stories_lecture" on public.stories for select using (
  owner_id = (select auth.uid()) or public.est_admin() or (
    not masquee and (expire_le > now() or a_la_une)
    and exists (select 1 from public.pros p where p.id = pro_id and p.statut = 'valide' and not ((select auth.uid()) = any(p.bloques)))
  ));
create policy "stories_ajout" on public.stories for insert to authenticated with check (
  owner_id = (select auth.uid()) and exists (select 1 from public.pros p where p.id = pro_id and p.owner_id = (select auth.uid()) and p.statut = 'valide'));
create policy "stories_maj" on public.stories for update to authenticated using (owner_id = (select auth.uid()) or public.est_admin());
create policy "stories_suppr" on public.stories for delete to authenticated using (owner_id = (select auth.uid()) or public.est_admin());

create or replace function public.proteger_story() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if not public.est_admin() then
    new.masquee := old.masquee; new.owner_id := old.owner_id; new.pro_id := old.pro_id; new.media := old.media; new.created_at := old.created_at; new.expire_le := old.expire_le;
  end if;
  return new;
end $$;
create trigger proteger_story before update on public.stories for each row execute function public.proteger_story();

create table if not exists public.story_vues (
  story_id uuid not null references public.stories(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  at timestamptz not null default now(),
  primary key (story_id, user_id)
);
alter table public.story_vues enable row level security;
create policy "vues_ajout" on public.story_vues for insert to authenticated with check (user_id = (select auth.uid()));
create policy "vues_lecture" on public.story_vues for select to authenticated using (
  user_id = (select auth.uid()) or exists (select 1 from public.stories s where s.id = story_id and s.owner_id = (select auth.uid())));

create table if not exists public.story_reactions (
  story_id uuid not null references public.stories(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  at timestamptz not null default now(),
  primary key (story_id, user_id)
);
alter table public.story_reactions enable row level security;
create policy "reac_ajout" on public.story_reactions for insert to authenticated with check (user_id = (select auth.uid()));
create policy "reac_suppr" on public.story_reactions for delete to authenticated using (user_id = (select auth.uid()));
create policy "reac_lecture" on public.story_reactions for select to authenticated using (
  user_id = (select auth.uid()) or exists (select 1 from public.stories s where s.id = story_id and s.owner_id = (select auth.uid())));

-- Suivre un pro
create table if not exists public.suivis (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  pro_id uuid not null references public.pros(id) on delete cascade,
  at timestamptz not null default now(),
  primary key (user_id, pro_id)
);
alter table public.suivis enable row level security;
create policy "suivis_ajout" on public.suivis for insert to authenticated with check (
  user_id = (select auth.uid()) and not exists (select 1 from public.pros p where p.id = pro_id and (select auth.uid()) = any(p.bloques)));
create policy "suivis_suppr" on public.suivis for delete to authenticated using (
  user_id = (select auth.uid()) or exists (select 1 from public.pros p where p.id = pro_id and p.owner_id = (select auth.uid())));
create policy "suivis_lecture" on public.suivis for select to authenticated using (
  user_id = (select auth.uid()) or exists (select 1 from public.pros p where p.id = pro_id and p.owner_id = (select auth.uid())) or public.est_admin());

create or replace function public.nb_abonnes(p uuid) returns integer language sql security definer set search_path to '' stable as $$
  select count(*)::int from public.suivis where pro_id = p;
$$;
grant execute on function public.nb_abonnes(uuid) to anon, authenticated;

-- Abonnés notifiés à chaque nouvelle story
create or replace function public.story_notif() returns trigger language plpgsql security definer set search_path to '' as $$
declare n text;
begin
  select nom into n from public.pros where id = new.pro_id;
  insert into public.notifs (user_id, icone, titre, texte, lien)
  select s.user_id, 'story', n || ' a posté une story', coalesce(nullif(new.legende,''), 'Va voir sa nouvelle réalisation.'), '/accueil/?story=' || new.pro_id
  from public.suivis s where s.pro_id = new.pro_id;
  return new;
end $$;
create trigger story_notif after insert on public.stories for each row execute function public.story_notif();
revoke all on function public.story_notif() from public, anon, authenticated;
revoke all on function public.proteger_story() from public, anon, authenticated;

-- Signaler une story
alter table public.signalements add column if not exists story_id uuid references public.stories(id) on delete set null;
