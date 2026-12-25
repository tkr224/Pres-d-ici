
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  prenom text not null default '', nom text not null default '', username text unique not null,
  email text not null, tel text default '', quartier text default '', photo text,
  role text not null default 'client' check (role in ('client','pro','admin')),
  pro_id uuid, onboarded boolean not null default false, pro_promo_vu boolean not null default false,
  interests text[] not null default '{}', solde integer not null default 0, absences integer not null default 0,
  favoris uuid[] not null default '{}', theme text default 'clair', notifs boolean default false, position boolean default false,
  suspendu boolean not null default false, created_at timestamptz not null default now()
);
create table public.pros (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  nom text not null, categorie text not null, quartier text default '', lat double precision, lng double precision,
  photos text[] not null default '{}', realisations text[] not null default '{}', services jsonb not null default '[]',
  salon boolean not null default true, domicile boolean not null default false, frais_deplacement integer not null default 0,
  horaires jsonb not null, pause jsonb, jours_off text[] not null default '{}',
  verifie boolean not null default false, piece_fournie boolean not null default false,
  statut text not null default 'en_attente' check (statut in ('en_attente','valide','refuse','suspendu')),
  plan text not null default 'gratuit', plan_jusqua timestamptz, fondateur boolean not null default true,
  mise_en_avant_jusqua timestamptz, bio text default '', reactivite integer not null default 10, created_at timestamptz not null default now()
);
alter table public.profiles add constraint profiles_pro_fk foreign key (pro_id) references public.pros(id) on delete set null;
create table public.pro_prives (pro_id uuid primary key references public.pros(id) on delete cascade, om text not null, tel text default '');
create table public.rdvs (
  id uuid primary key default gen_random_uuid(), client_id uuid not null references public.profiles(id) on delete cascade,
  pro_id uuid not null references public.pros(id) on delete cascade, service_id text not null, debut timestamptz not null, duree integer not null,
  lieu text not null, adresse text, prix integer not null, frais integer not null, deplacement integer not null default 0, total integer not null,
  paye_avec text, statut text not null default 'en_attente', code text unique not null, code_utilise boolean not null default false,
  reponse_client text, reponse_pro text, avis_fait boolean default false, verse boolean default false, rembourse integer, created_at timestamptz not null default now()
);
create table public.avis (
  id uuid primary key default gen_random_uuid(), rdv_id uuid unique not null references public.rdvs(id) on delete cascade,
  pro_id uuid not null references public.pros(id) on delete cascade, client_id uuid not null references public.profiles(id) on delete cascade,
  prenom text not null default '', note integer not null check (note between 1 and 5), tags text[] not null default '{}', texte text default '', at timestamptz not null default now()
);
create table public.signalements (
  id uuid primary key default gen_random_uuid(), rdv_id uuid references public.rdvs(id) on delete set null,
  de_id uuid not null references public.profiles(id) on delete cascade, cible text not null check (cible in ('pro','client')),
  cible_id uuid not null, motifs text[] not null, texte text not null, statut text not null default 'ouvert', decision text, at timestamptz not null default now()
);
create table public.notifs (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade,
  icone text not null, titre text not null, texte text not null, lien text, lu boolean not null default false, at timestamptz not null default now()
);
create table public.mouvements (
  id uuid primary key default gen_random_uuid(), user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null, montant integer not null, label text not null, at timestamptz not null default now()
);
create index on public.pros(statut); create index on public.pros(owner_id); create index on public.notifs(user_id);
create index on public.rdvs(client_id); create index on public.rdvs(pro_id); create index on public.signalements(de_id);
create index on public.avis(pro_id); create index on public.mouvements(user_id); create index on public.avis(client_id);

-- admin ?
create or replace function public.est_admin() returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'admin');
$$;

-- profil créé à l'inscription
create or replace function public.nouvel_utilisateur() returns trigger language plpgsql security definer set search_path = '' as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into public.profiles (id, email, prenom, nom, username, tel, quartier, role)
  values (new.id, new.email, coalesce(m->>'prenom', m->>'given_name', ''), coalesce(m->>'nom', m->>'family_name', ''),
    coalesce(nullif(m->>'username',''), split_part(new.email,'@',1) || substr(new.id::text,1,4)), coalesce(m->>'tel',''), coalesce(m->>'quartier',''),
    case when lower(new.email) = 'tunkaracelso@gmail.com' then 'admin' else 'client' end);
  insert into public.notifs (user_id, icone, titre, texte) values (new.id, 'hand', 'Bienvenue sur Près d’ici', 'Trouve un pro près de chez toi.');
  return new;
end $$;
create trigger a_inscription after insert on auth.users for each row execute function public.nouvel_utilisateur();

-- champs protégés du profil : seul l'admin les change
create or replace function public.proteger_profil() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not public.est_admin() and coalesce(current_setting('app.systeme', true),'') <> 'oui' then
    new.role := old.role; new.solde := old.solde; new.absences := old.absences; new.suspendu := old.suspendu; new.email := old.email; new.pro_id := old.pro_id;
  end if;
  return new;
end $$;
create trigger profil_protege before update on public.profiles for each row execute function public.proteger_profil();

-- champs protégés du pro
create or replace function public.proteger_pro() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if not public.est_admin() then new.statut := 'en_attente'; new.verifie := false; new.plan := 'gratuit'; new.mise_en_avant_jusqua := null; new.fondateur := true; new.plan_jusqua := null; end if;
    new.owner_id := coalesce(new.owner_id, (select auth.uid()));
    return new;
  end if;
  if not public.est_admin() then
    new.statut := old.statut; new.verifie := old.verifie; new.plan := old.plan; new.plan_jusqua := old.plan_jusqua; new.mise_en_avant_jusqua := old.mise_en_avant_jusqua; new.fondateur := old.fondateur; new.owner_id := old.owner_id; new.reactivite := old.reactivite;
  end if;
  return new;
end $$;
create trigger pro_protege before insert or update on public.pros for each row execute function public.proteger_pro();

-- lier le pro au profil après création
create or replace function public.lier_pro() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform set_config('app.systeme','oui',true);
  update public.profiles set pro_id = new.id where id = new.owner_id;
  insert into public.notifs (user_id, icone, titre, texte) values (new.owner_id, 'hourglass', 'Demande envoyée', 'L’équipe vérifie ton profil pro. Tu seras prévenu ici.');
  perform set_config('app.systeme','',true);
  return new;
end $$;
create trigger pro_cree after insert on public.pros for each row execute function public.lier_pro();

-- notifier quand l'admin valide ou refuse
create or replace function public.statut_pro_change() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.statut is distinct from old.statut then
    perform set_config('app.systeme','oui',true);
    if new.statut = 'valide' then
      update public.profiles set role = 'pro' where id = new.owner_id and role = 'client';
      update public.pros set plan = 'pro', plan_jusqua = now() + interval '60 days' where id = new.id and fondateur and plan_jusqua is null;
      insert into public.notifs (user_id, icone, titre, texte, lien) values (new.owner_id, 'check', 'Profil pro validé', 'Tu apparais maintenant dans l’app. Pro fondateur : 2 mois Pro offerts.', '/pro/');
    elsif new.statut = 'refuse' then
      insert into public.notifs (user_id, icone, titre, texte) values (new.owner_id, 'x', 'Profil pro refusé', 'Ton profil ne respecte pas les règles. Contacte l’équipe.');
    elsif new.statut = 'suspendu' then
      insert into public.notifs (user_id, icone, titre, texte) values (new.owner_id, 'x', 'Profil pro suspendu', 'Ton profil n’apparaît plus. Contacte l’équipe.');
    end if;
    perform set_config('app.systeme','',true);
  end if;
  return new;
end $$;
create trigger pro_statut after update on public.pros for each row execute function public.statut_pro_change();

-- signalement : accusé de réception, décision : prévenir
create or replace function public.signalement_notif() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    new.de_id := (select auth.uid()); new.statut := 'ouvert'; new.decision := null;
    insert into public.notifs (user_id, icone, titre, texte) values (new.de_id, 'flag', 'Signalement reçu', 'L’équipe enquête et te répond sous 48 h.');
  elsif new.statut = 'traite' and old.statut <> 'traite' then
    insert into public.notifs (user_id, icone, titre, texte) values (new.de_id, 'info', 'Ton signalement', 'Décision de l’équipe : ' || lower(coalesce(new.decision,'traité')) || '.');
  end if;
  return new;
end $$;
create trigger signalement_avant before insert or update on public.signalements for each row execute function public.signalement_notif();

-- connexion par nom d'utilisateur
create or replace function public.email_de(u text) returns text language sql stable security definer set search_path = '' as $$
  select email from public.profiles where lower(username) = lower(u) limit 1;
$$;
grant execute on function public.email_de(text) to anon, authenticated;

-- nom d'utilisateur libre ?
create or replace function public.username_libre(u text) returns boolean language sql stable security definer set search_path = '' as $$
  select not exists (select 1 from public.profiles where lower(username) = lower(u));
$$;
grant execute on function public.username_libre(text) to anon, authenticated;

alter table public.profiles enable row level security; alter table public.pros enable row level security; alter table public.pro_prives enable row level security;
alter table public.rdvs enable row level security; alter table public.avis enable row level security; alter table public.signalements enable row level security;
alter table public.notifs enable row level security; alter table public.mouvements enable row level security;

create policy profil_lire on public.profiles for select to authenticated using (id = (select auth.uid()) or public.est_admin());
create policy profil_modif on public.profiles for update to authenticated using (id = (select auth.uid()) or public.est_admin()) with check (id = (select auth.uid()) or public.est_admin());
create policy profil_suppr on public.profiles for delete to authenticated using (id = (select auth.uid()) or public.est_admin());

create policy pros_lire on public.pros for select to anon, authenticated using (statut = 'valide' or owner_id = (select auth.uid()) or public.est_admin());
create policy pros_creer on public.pros for insert to authenticated with check (owner_id = (select auth.uid()));
create policy pros_modif on public.pros for update to authenticated using (owner_id = (select auth.uid()) or public.est_admin()) with check (owner_id = (select auth.uid()) or public.est_admin());

create policy prives_tout on public.pro_prives for all to authenticated
  using (public.est_admin() or exists (select 1 from public.pros p where p.id = pro_id and p.owner_id = (select auth.uid())))
  with check (public.est_admin() or exists (select 1 from public.pros p where p.id = pro_id and p.owner_id = (select auth.uid())));

create policy rdvs_lire on public.rdvs for select to authenticated using (client_id = (select auth.uid()) or public.est_admin() or exists (select 1 from public.pros p where p.id = pro_id and p.owner_id = (select auth.uid())));
create policy avis_lire on public.avis for select to anon, authenticated using (true);
create policy sig_creer on public.signalements for insert to authenticated with check (true);
create policy sig_lire on public.signalements for select to authenticated using (de_id = (select auth.uid()) or public.est_admin());
create policy sig_modif on public.signalements for update to authenticated using (public.est_admin()) with check (public.est_admin());
create policy notifs_lire on public.notifs for select to authenticated using (user_id = (select auth.uid()));
create policy notifs_modif on public.notifs for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy mouv_lire on public.mouvements for select to authenticated using (user_id = (select auth.uid()) or public.est_admin());

-- photos
insert into storage.buckets (id, name, public) values ('photos','photos', true) on conflict do nothing;
create policy photos_ajout on storage.objects for insert to authenticated with check (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy photos_suppr on storage.objects for delete to authenticated using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
