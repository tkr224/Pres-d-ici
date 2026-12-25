-- Code secret réservé au client, paiement après acceptation, équipe, congés.

-- ─────────────── Colonnes et tables ───────────────
alter table public.rdvs
  add column if not exists service_nom text,
  add column if not exists membre_id uuid,
  add column if not exists accepte_le timestamptz,
  add column if not exists payer_avant timestamptz,
  add column if not exists paye integer not null default 0;

-- Le code quitte rdvs : le pro peut lire cette table, donc il y voyait le code.
create table public.rdv_codes (
  rdv_id uuid primary key references public.rdvs(id) on delete cascade,
  code text not null
);
insert into public.rdv_codes (rdv_id, code) select id, code from public.rdvs where code is not null;
alter table public.rdvs alter column code drop not null;
update public.rdvs set code = null;
comment on column public.rdvs.code is 'Abandonné : le code est dans rdv_codes, lisible par le client seul.';
alter table public.rdv_codes enable row level security;
create policy code_client on public.rdv_codes for select to authenticated
  using (exists (select 1 from public.rdvs r where r.id = rdv_id and r.client_id = (select auth.uid())));

-- Essais ratés, pour empêcher de deviner un code
create table public.code_essais (id bigint generated always as identity primary key, pro_id uuid not null references public.pros(id) on delete cascade, at timestamptz not null default now());
create index code_essais_pro on public.code_essais (pro_id, at);
alter table public.code_essais enable row level security;

create table public.equipe (
  id uuid primary key default gen_random_uuid(),
  pro_id uuid not null references public.pros(id) on delete cascade,
  nom text not null check (length(trim(nom)) between 2 and 40),
  metier text not null default '' check (length(metier) <= 40),
  photo text,
  services text[] not null default '{}',      -- vide = tous les services
  horaires jsonb,                             -- null = horaires de la boutique
  actif boolean not null default true,
  created_at timestamptz not null default now()
);
create index equipe_pro on public.equipe (pro_id);
alter table public.rdvs add constraint rdvs_membre_fk foreign key (membre_id) references public.equipe(id) on delete set null;
create index if not exists rdvs_pro_debut on public.rdvs (pro_id, debut);
alter table public.equipe enable row level security;
create policy equipe_lire on public.equipe for select to anon, authenticated using (exists (select 1 from public.pros p where p.id = pro_id));
create policy equipe_ajout on public.equipe for insert to authenticated with check (exists (select 1 from public.pros p where p.id = pro_id and p.owner_id = (select auth.uid())));
create policy equipe_modif on public.equipe for update to authenticated using (exists (select 1 from public.pros p where p.id = pro_id and p.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.pros p where p.id = pro_id and p.owner_id = (select auth.uid())));
create policy equipe_suppr on public.equipe for delete to authenticated using (exists (select 1 from public.pros p where p.id = pro_id and p.owner_id = (select auth.uid())));

create table public.conges (
  id uuid primary key default gen_random_uuid(),
  pro_id uuid not null references public.pros(id) on delete cascade,
  membre_id uuid references public.equipe(id) on delete cascade,  -- null = toute la boutique
  debut timestamptz not null,
  fin timestamptz not null,
  motif text not null default '' check (length(motif) <= 60),
  created_at timestamptz not null default now(),
  check (fin > debut and fin <= debut + interval '366 days')
);
create index conges_pro on public.conges (pro_id, fin);
alter table public.conges enable row level security;
-- Le motif est privé : seul le pro lit ses congés. Les clients voient juste « occupé ».
create policy conges_lire on public.conges for select to authenticated using (exists (select 1 from public.pros p where p.id = pro_id and p.owner_id = (select auth.uid())));
create policy conges_suppr on public.conges for delete to authenticated using (exists (select 1 from public.pros p where p.id = pro_id and p.owner_id = (select auth.uid())));

create table public.paiements (
  id uuid primary key default gen_random_uuid(),
  rdv_id uuid references public.rdvs(id) on delete set null,
  client_id uuid references public.profiles(id) on delete set null,
  montant integer not null check (montant > 0),
  moyen text not null,                         -- 'test', 'solde', ou le nom du prestataire
  reference text,                              -- référence donnée par le prestataire
  statut text not null default 'initie' check (statut in ('initie', 'reussi', 'echoue')),
  created_at timestamptz not null default now(),
  confirme_le timestamptz
);
create unique index paiements_reference on public.paiements (moyen, reference) where reference is not null;
create index paiements_rdv on public.paiements (rdv_id);
alter table public.paiements enable row level security;
create policy paiements_lire on public.paiements for select to authenticated using (client_id = (select auth.uid()) or public.est_admin());

-- Ce que l'app doit aux pros
create table public.versements (
  id uuid primary key default gen_random_uuid(),
  pro_id uuid references public.pros(id) on delete set null,
  rdv_id uuid unique references public.rdvs(id) on delete set null,
  montant integer not null check (montant > 0),
  statut text not null default 'a_verser' check (statut in ('a_verser', 'verse')),
  reference text,
  created_at timestamptz not null default now(),
  verse_le timestamptz
);
create index versements_pro on public.versements (pro_id);
alter table public.versements enable row level security;
create policy versements_lire on public.versements for select to authenticated
  using (public.est_admin() or exists (select 1 from public.pros p where p.id = pro_id and p.owner_id = (select auth.uid())));

-- Écriture uniquement par les fonctions ci-dessous
revoke all on public.rdv_codes, public.code_essais, public.paiements, public.versements, public.conges, public.equipe from anon, authenticated;
grant select on public.rdv_codes, public.paiements, public.versements to authenticated;
grant select, delete on public.conges to authenticated;
grant select on public.equipe to anon, authenticated;
grant insert, update, delete on public.equipe to authenticated;

insert into public.reglages (cle, valeur) values ('paiement_actif', 'false') on conflict (cle) do nothing;

-- ─────────────── Petits outils internes ───────────────
create or replace function public._min(t text) returns integer language sql immutable set search_path to '' as
$$ select split_part(t, ':', 1)::int * 60 + split_part(t, ':', 2)::int $$;

create or replace function public._quand(d timestamptz) returns text language sql stable set search_path to '' as
$$ select to_char(d at time zone 'UTC', 'DD/MM à HH24:MI') $$;

create or replace function public.max_equipe(plan text) returns integer language sql immutable set search_path to '' as
$$ select case plan when 'pro' then 3 when 'salon' then 6 else 0 end $$;

-- Membres qui prennent des RDV aujourd'hui, selon la formule en cours
create or replace function public._equipe(pid uuid) returns setof public.equipe language sql stable security definer set search_path to '' as $$
  select e.* from public.equipe e join public.pros p on p.id = e.pro_id
  where e.pro_id = pid and e.actif order by e.created_at, e.id
  limit (select public.max_equipe(public.plan_effectif(p2)) from public.pros p2 where p2.id = pid) $$;

create or replace function public._crediter(uid uuid, m integer, lib text) returns void language plpgsql security definer set search_path to '' as $$
begin
  if m <= 0 or uid is null then return; end if;
  perform set_config('app.systeme', 'oui', true);
  update public.profiles set solde = solde + m where id = uid;
  perform set_config('app.systeme', '', true);
  insert into public.mouvements (user_id, type, montant, label) values (uid, 'credit', m, lib);
end $$;

-- 1re absence ou annulation tardive : 100 %, ensuite 90 %
create or replace function public._taux_absence(uid uuid) returns integer language plpgsql security definer set search_path to '' as $$
declare n int;
begin
  perform set_config('app.systeme', 'oui', true);
  update public.profiles set absences = absences + 1 where id = uid returning absences into n;
  perform set_config('app.systeme', '', true);
  return case when n <= 1 then 100 else 90 end;
end $$;

create or replace function public._rembourser(rid uuid, taux integer, lib text) returns integer language plpgsql security definer set search_path to '' as $$
declare r public.rdvs; m int;
begin
  select * into r from public.rdvs where id = rid for update;
  if r.paye <= 0 or r.rembourse is not null then return 0; end if;
  -- argent fictif : on ne crédite pas un vrai solde
  if exists (select 1 from public.paiements where rdv_id = rid and moyen = 'test') then return 0; end if;
  m := floor(r.paye * taux / 100.0);
  update public.rdvs set rembourse = m where id = rid;
  perform public._crediter(r.client_id, m, lib);
  return m;
end $$;

-- ─────────────── Disponibilité ───────────────
-- Un créneau est tenu par une demande, un RDV à payer (dans les temps) ou un RDV confirmé
create or replace function public._tient(r public.rdvs) returns boolean language sql stable set search_path to '' as $$
  select (r.statut = 'en_attente' and r.debut > now()) or r.statut in ('confirme', 'a_verifier') or (r.statut = 'a_payer' and r.payer_avant > now()) $$;

-- Pourquoi cette personne (ou la boutique si m est vide) ne peut pas à cette heure ; null = libre
create or replace function public._refus(p public.pros, m public.equipe, p_debut timestamptz, p_duree integer, p_sauf uuid default null) returns text language plpgsql stable security definer set search_path to '' as $$
declare h jsonb; loc timestamp := p_debut at time zone 'UTC'; a int; b int; v_fin timestamptz := p_debut + make_interval(mins => p_duree);
begin
  -- la boutique doit être ouverte, puis la personne doit travailler
  a := extract(hour from loc) * 60 + extract(minute from loc); b := a + p_duree;
  h := p.horaires -> extract(dow from loc)::int;
  if h is null or not (h->>'ouvert')::boolean or to_char(loc, 'YYYY-MM-DD') = any(coalesce(p.jours_off, '{}')) then return 'Le pro est fermé ce jour-là.'; end if;
  if a < public._min(h->>'debut') or b > public._min(h->>'fin') then return 'En dehors des horaires du pro.'; end if;
  if p.pause is not null and a < public._min(p.pause->>'fin') and b > public._min(p.pause->>'debut') then return 'Ce créneau tombe sur la pause du pro.'; end if;
  if m.id is not null and m.horaires is not null then
    h := m.horaires -> extract(dow from loc)::int;
    if h is null or not (h->>'ouvert')::boolean or a < public._min(h->>'debut') or b > public._min(h->>'fin') then return m.nom || ' ne travaille pas à cette heure.'; end if;
  end if;
  if exists (select 1 from public.conges c where c.pro_id = p.id and (c.membre_id is null or c.membre_id = m.id) and c.debut < v_fin and c.fin > p_debut) then return 'Pas disponible à ce moment-là.'; end if;
  if exists (select 1 from public.rdvs r where r.pro_id = p.id and r.id is distinct from p_sauf and (m.id is null or r.membre_id is null or r.membre_id = m.id) and public._tient(r)
      and r.debut < v_fin and r.debut + make_interval(mins => r.duree) > p_debut) then return 'Ce créneau vient d’être pris. Choisis une autre heure.'; end if;
  return null;
end $$;

-- Heures occupées, sans nom ni motif. membre_id vide = toute la boutique
create or replace function public.occupations(pid uuid, p_de timestamptz, p_a timestamptz) returns table (membre_id uuid, debut timestamptz, fin timestamptz)
language sql stable security definer set search_path to '' as $$
  select r.membre_id, r.debut, r.debut + make_interval(mins => r.duree) from public.rdvs r
  where r.pro_id = pid and public._tient(r) and r.debut < least(p_a, p_de + interval '62 days') and r.debut > p_de - interval '1 day'
  union all
  select c.membre_id, c.debut, c.fin from public.conges c where c.pro_id = pid
    -- le congé d'une personne ne ferme pas une boutique qui n'a plus d'équipe active
    and (c.membre_id is null or exists (select 1 from public._equipe(pid) e where e.id = c.membre_id)) and c.debut < least(p_a, p_de + interval '62 days') and c.fin > p_de $$;

-- ─────────────── Réserver ───────────────
drop function public.reserver(uuid, text, timestamptz, text, text, text, text);
create function public.reserver(pid uuid, sid text, p_debut timestamptz, p_lieu text, p_adresse text, p_note text default null, p_mode text default 'total', p_membre uuid default null)
returns json language plpgsql security definer set search_path to '' as $$
declare p public.pros; sv jsonb; c public.profiles; m public.equipe; choix public.equipe; rid uuid; tot int; px int; du int; motif text; refus text; nb int := 0; trouve boolean := false;
begin
  select * into c from public.profiles where id = auth.uid();
  if c.id is null then return json_build_object('erreur', 'Connecte-toi d’abord.'); end if;
  if c.suspendu then return json_build_object('erreur', 'Ton compte est suspendu.'); end if;
  -- ouvert au public seulement si les réservations ET le paiement marchent
  if c.role <> 'admin' and (select count(*) from public.reglages where cle in ('reservation_ouverte', 'paiement_actif') and valeur = 'true'::jsonb) < 2 then
    return json_build_object('erreur', 'Les réservations ouvrent bientôt.'); end if;
  -- une seule demande à la fois par client, sinon la limite de 3 se contourne en parallèle
  perform pg_advisory_xact_lock(hashtextextended('client' || c.id::text, 0));
  -- une seule réservation à la fois par boutique : deux clients ne peuvent pas prendre la même heure
  perform pg_advisory_xact_lock(hashtextextended(pid::text, 0));
  select * into p from public.pros where id = pid and statut = 'valide';
  if p.id is null then return json_build_object('erreur', 'Ce pro n’est pas disponible.'); end if;
  if p.owner_id = c.id then return json_build_object('erreur', 'Tu ne peux pas réserver chez toi-même.'); end if;
  if c.id = any(coalesce(p.bloques, '{}')) then return json_build_object('erreur', 'Ce pro ne prend pas tes réservations.'); end if;
  select x into sv from jsonb_array_elements(p.services) x where x->>'id' = sid;
  if sv is null then return json_build_object('erreur', 'Service introuvable.'); end if;
  if p_lieu is null or p_lieu not in ('salon', 'domicile') or (p_lieu = 'salon' and not p.salon) or (p_lieu = 'domicile' and not p.domicile) then return json_build_object('erreur', 'Lieu non proposé par ce pro.'); end if;
  if p_lieu = 'domicile' and length(trim(coalesce(p_adresse, ''))) < 4 then return json_build_object('erreur', 'Indique ton adresse.'); end if;
  if p_debut is null or p_debut < now() + interval '30 minutes' then return json_build_object('erreur', 'Choisis une heure au moins 30 min plus tard.'); end if;
  if p_debut > now() + interval '30 days' then return json_build_object('erreur', 'Réserve au maximum 30 jours à l’avance.'); end if;
  du := (sv->>'duree')::int; px := (sv->>'prix')::int;

  for m in select * from public._equipe(pid) loop
    nb := nb + 1;
    if p_membre is not null and m.id <> p_membre then continue; end if;
    if cardinality(m.services) > 0 and not sid = any(m.services) then refus := coalesce(refus, m.nom || ' ne fait pas ce service.'); continue; end if;
    motif := public._refus(p, m, p_debut, du);
    if motif is not null then refus := motif; continue; end if;
    -- « peu importe » : la personne qui a le moins de RDV ce jour-là
    if not trouve or (select count(*) from public.rdvs r where r.membre_id = m.id and public._tient(r) and (r.debut at time zone 'UTC')::date = (p_debut at time zone 'UTC')::date)
        < (select count(*) from public.rdvs r where r.membre_id = choix.id and public._tient(r) and (r.debut at time zone 'UTC')::date = (p_debut at time zone 'UTC')::date) then choix := m; end if;
    trouve := true;
  end loop;
  if nb = 0 then
    if p_membre is not null then return json_build_object('erreur', 'Cette personne ne prend plus de RDV ici.'); end if;
    refus := public._refus(p, null::public.equipe, p_debut, du);
    if refus is not null then return json_build_object('erreur', refus); end if;
  elsif not trouve then return json_build_object('erreur', coalesce(refus, 'Cette personne ne prend plus de RDV ici.')); end if;

  if (select count(*) from public.rdvs where client_id = c.id and debut > now() and (statut = 'en_attente' or (statut = 'a_payer' and payer_avant > now()))) >= 3 then return json_build_object('erreur', 'Tu as déjà 3 demandes en cours.'); end if;
  tot := px + 5000;
  insert into public.rdvs (client_id, pro_id, service_id, service_nom, membre_id, debut, duree, lieu, adresse, prix, frais, deplacement, total, statut, code_utilise, acompte, note, mode_paiement)
  values (c.id, pid, sid, sv->>'nom', choix.id, p_debut, du, p_lieu, nullif(trim(p_adresse), ''), px, 5000, 0, tot, 'en_attente', false,
    case when p_mode = 'acompte' then least(tot, ceil(px * 0.5 / 1000.0)::int * 1000 + 5000) else tot end,
    nullif(left(trim(coalesce(p_note, '')), 200), ''), case when p_mode = 'acompte' then 'acompte' else 'total' end) returning id into rid;
  insert into public.rdv_codes (rdv_id, code) values (rid, lpad((('x' || left(replace(gen_random_uuid()::text, '-', ''), 8))::bit(32)::bigint % 1000000)::text, 6, '0'));
  perform public.notifier_user(p.owner_id, 'calendar', 'Nouvelle demande', c.prenom || ' veut « ' || (sv->>'nom') || ' »' || case when choix.id is not null then ' avec ' || choix.nom else '' end || ' le ' || public._quand(p_debut) || '. Accepte ou refuse.', '/pro/');
  return json_build_object('id', rid);
end $$;

-- ─────────────── Accepter, puis payer ───────────────
create or replace function public.repondre_rdv(rid uuid, accepter boolean) returns text language plpgsql security definer set search_path to '' as $$
declare r public.rdvs; p public.pros;
begin
  select * into r from public.rdvs where id = rid for update; select * into p from public.pros where id = r.pro_id;
  if p.id is null or p.owner_id is distinct from auth.uid() then return 'Pas autorisé.'; end if;
  if r.statut <> 'en_attente' then return 'Cette demande n’est plus en attente.'; end if;
  if r.debut < now() then update public.rdvs set statut = 'annule_auto' where id = rid; return 'Trop tard, l’heure est passée.'; end if;
  if accepter then
    update public.rdvs set statut = 'a_payer', reponse_pro = 'oui', accepte_le = now(), payer_avant = least(now() + interval '30 minutes', r.debut) where id = rid;
    perform public.notifier_user(r.client_id, 'check', 'Accepté : paie pour confirmer', p.nom || ' est d’accord pour le ' || public._quand(r.debut) || '. Tu as 30 min pour payer, sinon l’heure se libère.', '/rdv/?id=' || rid);
  else
    update public.rdvs set statut = 'refuse', reponse_pro = 'non' where id = rid;
    perform public.notifier_user(r.client_id, 'x', 'Demande refusée', p.nom || ' ne peut pas à cette heure. Tu n’as rien payé. Essaie un autre créneau.', '/rdv/?id=' || rid);
  end if;
  return null;
end $$;

create or replace function public._a_payer(r public.rdvs) returns integer language sql immutable set search_path to '' as $$
  select case when r.statut = 'a_payer' then case when r.mode_paiement = 'acompte' then coalesce(r.acompte, r.total) else r.total end - r.paye
    when r.statut = 'confirme' then r.total - r.paye else 0 end $$;

-- Range un paiement reçu. Si le RDV n'est plus payable, l'argent va sur le solde du client.
create or replace function public._encaisser(rid uuid, m integer) returns boolean language plpgsql security definer set search_path to '' as $$
declare r public.rdvs; p public.pros;
begin
  select * into r from public.rdvs where id = rid for update; select * into p from public.pros where id = r.pro_id;
  if (r.statut = 'a_payer' and r.payer_avant <= now()) or public._a_payer(r) <> m then
    perform public._crediter(r.client_id, m, 'Paiement arrivé trop tard');
    perform public.notifier_user(r.client_id, 'info', 'Paiement ajouté à ton solde', 'L’heure s’était libérée. Tes ' || m || ' GNF sont sur ton solde.', '/solde/');
    return false;
  end if;
  update public.rdvs set paye = paye + m, statut = 'confirme' where id = rid;
  if r.statut = 'a_payer' then
    perform public.notifier_user(r.client_id, 'check', 'RDV confirmé', p.nom || ' t’attend le ' || public._quand(r.debut) || '. Montre ton QR en arrivant.', '/rdv/?id=' || rid);
    perform public.notifier_user(p.owner_id, 'check', 'RDV payé et confirmé', 'Le client a payé pour le ' || public._quand(r.debut) || '.', '/pro/');
  else perform public.notifier_user(p.owner_id, 'check', 'Reste payé', 'Tout est payé. Tu peux scanner le QR du client.', '/pro-scan/'); end if;
  return true;
end $$;

-- Payer avec son solde
create or replace function public.payer_solde(rid uuid) returns text language plpgsql security definer set search_path to '' as $$
declare r public.rdvs; m int; s int;
begin
  select * into r from public.rdvs where id = rid and client_id = auth.uid() for update;
  if r.id is null then return 'RDV introuvable.'; end if;
  m := public._a_payer(r);
  if m <= 0 then return 'Rien à payer pour ce RDV.'; end if;
  if r.statut = 'a_payer' and r.payer_avant <= now() then return 'Trop tard : l’heure s’est libérée.'; end if;
  select solde into s from public.profiles where id = r.client_id for no key update;
  if s < m then return 'Ton solde ne suffit pas.'; end if;
  perform set_config('app.systeme', 'oui', true);
  update public.profiles set solde = solde - m where id = r.client_id;
  perform set_config('app.systeme', '', true);
  insert into public.mouvements (user_id, type, montant, label) values (r.client_id, 'debit', -m, 'RDV du ' || public._quand(r.debut));
  insert into public.paiements (rdv_id, client_id, montant, moyen, statut, confirme_le) values (rid, r.client_id, m, 'solde', 'reussi', now());
  perform public._encaisser(rid, m);
  return null;
end $$;

-- Faux paiement, pour l'admin seulement, sur ses propres RDV
create or replace function public.payer_test(rid uuid) returns text language plpgsql security definer set search_path to '' as $$
declare r public.rdvs; m int;
begin
  if not public.est_admin() then return 'Réservé à l’admin.'; end if;
  select * into r from public.rdvs where id = rid and client_id = auth.uid() for update;
  if r.id is null then return 'RDV introuvable.'; end if;
  m := public._a_payer(r);
  if m <= 0 then return 'Rien à payer pour ce RDV.'; end if;
  if r.statut = 'a_payer' and r.payer_avant <= now() then return 'Trop tard : l’heure s’est libérée.'; end if;
  insert into public.paiements (rdv_id, client_id, montant, moyen, statut, confirme_le) values (rid, r.client_id, m, 'test', 'reussi', now());
  perform public._encaisser(rid, m);
  return null;
end $$;

-- ── La prise pour le futur prestataire (appelée par une fonction serveur, jamais par le téléphone) ──
create or replace function public.initier_paiement(rid uuid, uid uuid, p_moyen text) returns json language plpgsql security definer set search_path to '' as $$
declare r public.rdvs; m int; pid uuid;
begin
  select * into r from public.rdvs where id = rid and client_id = uid for update;
  m := public._a_payer(r);
  if r.id is null or m <= 0 then return json_build_object('erreur', 'Rien à payer pour ce RDV.'); end if;
  if r.statut = 'a_payer' then
    if r.payer_avant <= now() then return json_build_object('erreur', 'Trop tard : l’heure s’est libérée.'); end if;
    -- laisse le temps de taper son code, sans bloquer l'heure sans fin
    update public.rdvs set payer_avant = greatest(payer_avant, least(now() + interval '10 minutes', accepte_le + interval '45 minutes', debut)) where id = rid;
  end if;
  insert into public.paiements (rdv_id, client_id, montant, moyen) values (rid, uid, m, p_moyen) returning id into pid;
  return json_build_object('id', pid, 'montant', m);
end $$;

-- Le même paiement confirmé deux fois ne compte qu'une fois ; un mauvais montant est refusé
create or replace function public.confirmer_paiement(p_id uuid, p_reference text, p_montant integer, p_reussi boolean) returns text language plpgsql security definer set search_path to '' as $$
declare x public.paiements;
begin
  select * into x from public.paiements where id = p_id for update;
  if x.id is null then return 'inconnu'; end if;
  if x.statut = 'reussi' then return 'deja'; end if;
  if not p_reussi then update public.paiements set statut = 'echoue', reference = p_reference where id = p_id; return 'echoue'; end if;
  if p_montant is distinct from x.montant then return 'montant'; end if;
  update public.paiements set statut = 'reussi', reference = p_reference, confirme_le = now() where id = p_id;
  if x.rdv_id is null then perform public._crediter(x.client_id, x.montant, 'Paiement sans RDV'); return 'solde'; end if;
  return case when public._encaisser(x.rdv_id, x.montant) then 'ok' else 'solde' end;
end $$;

-- ─────────────── Annuler ───────────────
create or replace function public.annuler_rdv(rid uuid) returns text language plpgsql security definer set search_path to '' as $$
declare r public.rdvs; p public.pros; client boolean; m int := 0; taux int := 100;
begin
  select * into r from public.rdvs where id = rid for update; select * into p from public.pros where id = r.pro_id;
  client := r.client_id = auth.uid();
  if r.id is null or auth.uid() is null or (not client and p.owner_id is distinct from auth.uid()) then return 'Pas autorisé.'; end if;
  if r.statut not in ('en_attente', 'a_payer', 'confirme') then return 'Ce RDV ne peut plus être annulé.'; end if;
  if r.debut <= now() then return 'L’heure du RDV est passée. Signale un problème à l’équipe.'; end if;
  if client and r.statut = 'confirme' and r.debut < now() + interval '24 hours' then taux := public._taux_absence(r.client_id); end if;
  update public.rdvs set statut = 'annule', reponse_client = case when client then 'non' else reponse_client end where id = rid;
  m := public._rembourser(rid, taux, case when client then 'RDV annulé' else 'RDV annulé par le pro' end);
  if client then
    perform public.notifier_user(p.owner_id, 'x', 'RDV annulé', 'Le client a annulé le RDV du ' || public._quand(r.debut) || '.', '/pro/');
    if m > 0 then perform public.notifier_user(r.client_id, 'info', 'Remboursé sur ton solde', m || ' GNF (' || taux || ' %) sont sur ton solde.', '/solde/'); end if;
  else perform public.notifier_user(r.client_id, 'x', 'RDV annulé par le pro', p.nom || ' a dû annuler ton RDV du ' || public._quand(r.debut) || '. Désolé !' || case when m > 0 then ' Tu es remboursé sur ton solde.' else '' end, '/rdv/?id=' || rid); end if;
  return null;
end $$;

-- ─────────────── Scanner ───────────────
create or replace function public._terminer(rid uuid) returns void language plpgsql security definer set search_path to '' as $$
declare r public.rdvs; n text; o uuid;
begin
  update public.rdvs set statut = 'termine' where id = rid and statut in ('confirme', 'a_verifier') returning * into r;
  if r.id is null then raise exception 'Ce RDV vient de changer. Réessaie.'; end if;
  select nom, owner_id into n, o from public.pros where id = r.pro_id;
  -- un RDV payé en mode test ne crée pas de vraie dette
  if r.prix > 0 and r.paye > 0 and not exists (select 1 from public.paiements where rdv_id = rid and moyen = 'test') then
    insert into public.versements (pro_id, rdv_id, montant) values (r.pro_id, rid, r.prix) on conflict (rdv_id) do nothing; end if;
  perform public.notifier_user(r.client_id, 'star', 'Merci pour ta visite', 'Comment ça s’est passé chez ' || n || ' ? Laisse un avis.', '/avis/?rdv=' || rid);
end $$;

create or replace function public.valider_code(p_code text) returns json language plpgsql security definer set search_path to '' as $$
declare r public.rdvs; p public.pros; c text; k text := regexp_replace(coalesce(p_code, ''), '\D', '', 'g');
begin
  select * into p from public.pros where owner_id = auth.uid() and statut = 'valide' limit 1;
  if p.id is null then return json_build_object('erreur', 'Réservé aux pros.'); end if;
  perform pg_advisory_xact_lock(hashtextextended('code' || p.id::text, 0));
  if (select count(*) from public.code_essais where pro_id = p.id and at > now() - interval '15 minutes') >= 5
    or (select count(*) from public.code_essais where pro_id = p.id and at > now() - interval '24 hours') >= 15 then
    return json_build_object('erreur', 'Trop d’essais ratés. Attends un peu ou contacte l’équipe.'); end if;
  select x.* into r from public.rdvs x join public.rdv_codes q on q.rdv_id = x.id where x.pro_id = p.id and q.code = k
    order by (x.statut = 'confirme') desc, abs(extract(epoch from x.debut - now())) limit 1
    for update of x; -- si une annulation est en cours, on attend et on relit le vrai statut
  -- même réponse pour tout code qui ne sert pas aujourd'hui : on ne confirme jamais qu'un code existe
  if r.id is null or r.statut not in ('confirme', 'termine') or now() < r.debut - interval '3 hours' or now() > r.debut + interval '1 day' then
    insert into public.code_essais (pro_id) values (p.id);
    return json_build_object('erreur', 'Code inconnu pour aujourd’hui. Vérifie les chiffres.');
  end if;
  if r.code_utilise or r.statut = 'termine' then return json_build_object('erreur', 'Ce QR a déjà été utilisé.'); end if;
  if r.paye < r.total then return json_build_object('erreur', 'Il reste ' || (r.total - r.paye) || ' GNF à payer. Le client paie dans l’app, puis tu rescannes.'); end if;
  update public.rdvs set code_utilise = true where id = r.id;
  perform public._terminer(r.id);
  select prenom into c from public.profiles where id = r.client_id;
  return json_build_object('ok', true, 'client', c, 'service', r.service_nom, 'total', r.prix);
end $$;

-- ─────────────── Équipe (admin) : litiges et versements ───────────────
create or replace function public.trancher_rdv(rid uuid, decision text) returns text language plpgsql security definer set search_path to '' as $$
declare r public.rdvs; p public.pros; m int;
begin
  if not public.est_admin() then return 'Réservé à l’admin.'; end if;
  select * into r from public.rdvs where id = rid for update; select * into p from public.pros where id = r.pro_id;
  if r.id is null or not (r.statut = 'a_verifier' or (r.statut = 'confirme' and r.debut < now())) then return 'Ce RDV n’est pas à vérifier.'; end if;
  if decision = 'venu' then
    if r.paye < r.total then return 'Le client n’a pas payé le reste. Impossible de payer le pro.'; end if;
    perform public._terminer(rid);
    perform public.notifier_user(p.owner_id, 'check', 'RDV confirmé par l’équipe', 'Tu seras payé pour le RDV du ' || public._quand(r.debut) || '.', '/pro/');
  elsif decision = 'client_absent' then
    update public.rdvs set statut = 'absent' where id = rid;
    m := public._rembourser(rid, public._taux_absence(r.client_id), 'Absence au RDV');
    perform public.notifier_user(r.client_id, 'info', 'Absence au RDV', 'Tu n’es pas venu le ' || public._quand(r.debut) || '. ' || m || ' GNF sont sur ton solde.', '/solde/');
    perform public.notifier_user(p.owner_id, 'info', 'Client absent', 'L’équipe a noté l’absence du client le ' || public._quand(r.debut) || '.', '/pro/');
  elsif decision = 'pro_absent' then
    update public.rdvs set statut = 'annule' where id = rid;
    perform public._rembourser(rid, 100, 'Pro absent');
    perform public.notifier_user(r.client_id, 'info', 'Remboursé à 100 %', 'Le pro n’a pas assuré ton RDV. Ton argent est sur ton solde.', '/solde/');
    perform public.notifier_user(p.owner_id, 'x', 'RDV non assuré', 'L’équipe a remboursé le client du ' || public._quand(r.debut) || '.', '/pro/');
  else return 'Décision inconnue.'; end if;
  return null;
end $$;

create or replace function public.marquer_verse(vid uuid, p_reference text) returns text language plpgsql security definer set search_path to '' as $$
declare v public.versements; o uuid;
begin
  if not public.est_admin() then return 'Réservé à l’admin.'; end if;
  if length(trim(coalesce(p_reference, ''))) < 3 then return 'Mets la référence du transfert.'; end if;
  update public.versements set statut = 'verse', verse_le = now(), reference = trim(p_reference) where id = vid and statut = 'a_verser' returning * into v;
  if v.id is null then return 'Déjà versé ou introuvable.'; end if;
  update public.rdvs set verse = true where id = v.rdv_id;
  select owner_id into o from public.pros where id = v.pro_id;
  if o is not null then perform public.notifier_user(o, 'check', 'Tu as été payé', v.montant || ' GNF envoyés sur ton Orange Money.', '/pro/'); end if;
  return null;
end $$;

-- ─────────────── Congés ───────────────
create or replace function public.ajouter_conge(pid uuid, p_debut timestamptz, p_fin timestamptz, p_motif text default '', p_membre uuid default null) returns json language plpgsql security definer set search_path to '' as $$
declare n int; cid uuid;
begin
  if not exists (select 1 from public.pros where id = pid and owner_id = auth.uid()) then return json_build_object('erreur', 'Pas autorisé.'); end if;
  if p_membre is not null and not exists (select 1 from public.equipe where id = p_membre and pro_id = pid) then return json_build_object('erreur', 'Personne introuvable.'); end if;
  if p_debut is null or p_fin is null or p_fin <= p_debut then return json_build_object('erreur', 'La fin doit être après le début.'); end if;
  if p_fin <= now() then return json_build_object('erreur', 'Cette période est déjà passée.'); end if;
  if p_fin > p_debut + interval '366 days' then return json_build_object('erreur', 'Un an maximum.'); end if;
  if (select count(*) from public.conges where pro_id = pid and fin > now()) >= 60 then return json_build_object('erreur', '60 absences à venir maximum.'); end if;
  perform pg_advisory_xact_lock(hashtextextended(pid::text, 0));
  insert into public.conges (pro_id, membre_id, debut, fin, motif) values (pid, p_membre, p_debut, p_fin, left(trim(coalesce(p_motif, '')), 60)) returning id into cid;
  -- les RDV déjà pris ne sont pas annulés tout seuls : on prévient le pro
  select count(*) into n from public.rdvs r where r.pro_id = pid and public._tient(r) and (p_membre is null or r.membre_id = p_membre or r.membre_id is null) and r.debut < p_fin and r.debut + make_interval(mins => r.duree) > p_debut;
  return json_build_object('id', cid, 'rdvs', n);
end $$;

-- ─────────────── Règles sur l'équipe ───────────────
create or replace function public.regles_equipe() returns trigger language plpgsql security definer set search_path to '' as $$
declare mx int; pid uuid := coalesce(new.pro_id, old.pro_id);
begin
  if tg_op <> 'INSERT' and (tg_op = 'DELETE' or (old.actif and not new.actif)) and exists (select 1 from public.pros where id = old.pro_id)
    and exists (select 1 from public.rdvs r where r.membre_id = old.id and r.debut > now() and public._tient(r)) then
    raise exception '% a encore des RDV à venir. Annule-les ou attends qu’ils passent.', old.nom; end if;
  if tg_op = 'DELETE' then return old; end if;
  if tg_op = 'UPDATE' then new.pro_id := old.pro_id; new.created_at := old.created_at; pid := old.pro_id; end if;
  new.nom := trim(new.nom); new.metier := trim(coalesce(new.metier, ''));
  if new.actif and (tg_op = 'INSERT' or not old.actif) then
    perform pg_advisory_xact_lock(hashtextextended('equipe' || pid::text, 0));
    select public.max_equipe(public.plan_effectif(p)) into mx from public.pros p where p.id = pid;
    if mx = 0 then raise exception 'L’équipe est dans les formules Plus et Équipe.'; end if;
    if (select count(*) from public.equipe where pro_id = pid and actif and id <> new.id) >= mx then raise exception 'Ta formule permet % personnes maximum.', mx; end if;
  end if;
  return new;
end $$;
create trigger regles_equipe before insert or update or delete on public.equipe for each row execute function public.regles_equipe();

-- Donner un RDV à quelqu'un de l'équipe (employée malade, RDV pris avant l'équipe…)
create or replace function public.attribuer_rdv(rid uuid, p_membre uuid) returns text language plpgsql security definer set search_path to '' as $$
declare r public.rdvs; p public.pros; m public.equipe; refus text;
begin
  select x.* into p from public.pros x join public.rdvs y on y.pro_id = x.id where y.id = rid;
  if p.id is null or p.owner_id is distinct from auth.uid() then return 'Pas autorisé.'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p.id::text, 0));
  select * into r from public.rdvs where id = rid for update;
  if r.debut <= now() or r.statut not in ('en_attente', 'a_payer', 'confirme') then return 'Ce RDV ne peut plus changer.'; end if;
  select * into m from public._equipe(p.id) e where e.id = p_membre;
  if m.id is null then return 'Cette personne ne prend pas de RDV.'; end if;
  if r.membre_id = m.id then return null; end if;
  if cardinality(m.services) > 0 and not r.service_id = any(m.services) then return m.nom || ' ne fait pas ce service.'; end if;
  refus := public._refus(p, m, r.debut, r.duree, r.id);
  if refus is not null then return m.nom || ' n’est pas libre à cette heure.'; end if;
  update public.rdvs set membre_id = m.id where id = rid;
  perform public.notifier_user(r.client_id, 'info', 'Ton RDV se fait avec ' || m.nom, p.nom || ', le ' || public._quand(r.debut) || '. L’heure ne change pas.', '/rdv/?id=' || rid);
  return null;
end $$;

-- Un compte ne peut pas disparaître avec l'argent des autres
create or replace function public.garder_argent() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if exists (select 1 from public.rdvs r left join public.pros p on p.id = r.pro_id where (r.client_id = old.id or p.owner_id = old.id) and r.statut in ('confirme', 'a_verifier'))
    or exists (select 1 from public.versements v join public.pros p on p.id = v.pro_id where p.owner_id = old.id and v.statut = 'a_verser') then
    raise exception 'Tu as encore un RDV payé ou de l’argent en attente. Termine ou annule-le, puis supprime ton compte.'; end if;
  return old;
end $$;
create trigger garder_argent before delete on public.profiles for each row execute function public.garder_argent();

-- ─────────────── Numéros visibles seulement quand le RDV est confirmé ───────────────
create or replace function public.contacts_rdv() returns table (rdv_id uuid, tel text) language sql stable security definer set search_path to '' as $$
  select r.id, coalesce(nullif(v.tel, ''), nullif(o.tel, '')) from public.rdvs r join public.pros p on p.id = r.pro_id
  left join public.pro_prives v on v.pro_id = p.id left join public.profiles o on o.id = p.owner_id
  where r.client_id = auth.uid() and r.statut = 'confirme' $$;

-- ─────────────── Tâche toutes les 10 minutes ───────────────
create or replace function public.envoyer_rappels() returns void language plpgsql security definer set search_path to '' as $$
declare r record;
begin
  for r in select x.*, p.owner_id, p.nom from public.rdvs x join public.pros p on p.id = x.pro_id
    where x.statut = 'confirme' and not x.rappel_veille and x.debut between now() + interval '20 hours' and now() + interval '26 hours' loop
    insert into public.notifs (user_id, icone, titre, texte, lien) values
      (r.client_id, 'calendar', 'RDV demain', 'Chez ' || r.nom || ' à ' || to_char(r.debut at time zone 'UTC', 'HH24:MI') || '. Annulation gratuite jusqu’à 24 h avant.', '/rdv/?id=' || r.id),
      (r.owner_id, 'calendar', 'RDV demain', 'Un client vient à ' || to_char(r.debut at time zone 'UTC', 'HH24:MI') || '. Pense à scanner son QR.', '/pro/');
    update public.rdvs set rappel_veille = true where id = r.id;
  end loop;
  for r in select x.*, p.owner_id, p.nom from public.rdvs x join public.pros p on p.id = x.pro_id
    where x.statut = 'confirme' and not x.rappel_heure and x.debut between now() and now() + interval '70 minutes' loop
    insert into public.notifs (user_id, icone, titre, texte, lien) values
      (r.client_id, 'calendar', 'RDV dans 1 h', 'Chez ' || r.nom || ' à ' || to_char(r.debut at time zone 'UTC', 'HH24:MI') || '. Garde ton QR prêt.', '/rdv/?id=' || r.id),
      (r.owner_id, 'calendar', 'RDV dans 1 h', 'Ton client arrive à ' || to_char(r.debut at time zone 'UTC', 'HH24:MI') || '.', '/pro/');
    update public.rdvs set rappel_heure = true where id = r.id;
  end loop;
  -- demande sans réponse
  for r in update public.rdvs set statut = 'annule_auto' where statut = 'en_attente' and debut < now() returning id, client_id loop
    perform public.notifier_user(r.client_id, 'x', 'Le pro n’a pas répondu', 'Ta demande est annulée. Tu n’as rien payé.', '/rdv/?id=' || r.id);
  end loop;
  -- accepté mais pas payé à temps
  for r in update public.rdvs set statut = 'expire' where statut = 'a_payer' and payer_avant < now() returning id, client_id, pro_id, debut loop
    perform public.notifier_user(r.client_id, 'x', 'Heure libérée', 'Tu n’as pas payé à temps. Tu peux refaire une demande.', '/rdv/?id=' || r.id);
    insert into public.notifs (user_id, icone, titre, texte, lien) select owner_id, 'info', 'Heure libérée', 'Le client n’a pas payé pour le ' || public._quand(r.debut) || '. Ce créneau est de nouveau libre.', '/pro/' from public.pros where id = r.pro_id;
  end loop;
  -- QR jamais scanné : l'équipe vérifie
  for r in update public.rdvs set statut = 'a_verifier' where statut = 'confirme' and debut < now() - interval '1 day' returning id, client_id, pro_id, debut loop
    perform public.notifier_user(r.client_id, 'info', 'RDV à vérifier', 'Le QR du ' || public._quand(r.debut) || ' n’a pas été scanné. L’équipe vérifie sous 48 h.', '/rdv/?id=' || r.id);
    insert into public.notifs (user_id, icone, titre, texte, lien) select owner_id, 'info', 'RDV à vérifier', 'Tu n’as pas scanné le QR du ' || public._quand(r.debut) || '. L’équipe vérifie sous 48 h.', '/pro/' from public.pros where id = r.pro_id;
    insert into public.notifs (user_id, icone, titre, texte, lien) select id, 'flag', 'RDV à vérifier', 'Un QR n’a pas été scanné.', '/admin/' from public.profiles where role = 'admin';
  end loop;
  -- le pro a oublié de scanner
  for r in select x.id, x.debut, p.owner_id from public.rdvs x join public.pros p on p.id = x.pro_id
    where x.statut = 'confirme' and x.debut + make_interval(mins => x.duree) < now() - interval '1 hour'
      and not exists (select 1 from public.notifs n where n.user_id = p.owner_id and n.cle = 'scan-' || x.id) loop
    insert into public.notifs (user_id, icone, titre, texte, lien, cle) values (r.owner_id, 'info', 'As-tu scanné le QR ?', 'Le RDV du ' || public._quand(r.debut) || ' n’est pas validé. Sans scan, tu n’es pas payé tout de suite.', '/pro-scan/', 'scan-' || r.id);
  end loop;
  -- formule bientôt finie : 7 jours avant, puis la veille
  insert into public.notifs (user_id, icone, titre, texte, lien, cle)
    select p.owner_id, 'info', case when k.j = 1 then 'Ta formule finit demain' else 'Ta formule finit bientôt' end, 'Fin le ' || to_char(p.plan_jusqua at time zone 'UTC', 'DD/MM') || '. Après, tu repasses en Solo : une seule personne prend les RDV.', '/pro/', 'formule-' || k.j || '-' || to_char(p.plan_jusqua, 'YYYYMMDD')
    from public.pros p cross join (values (7), (1)) k(j)
    where p.statut = 'valide' and p.plan <> 'gratuit' and p.plan_jusqua > now() and p.plan_jusqua <= now() + make_interval(days => k.j)
      and not (k.j = 7 and p.plan_jusqua <= now() + interval '1 day')
      and not exists (select 1 from public.notifs n where n.user_id = p.owner_id and n.cle = 'formule-' || k.j || '-' || to_char(p.plan_jusqua, 'YYYYMMDD'));
  delete from public.code_essais where at < now() - interval '7 days';
end $$;

-- ─────────────── Qui a le droit d'appeler quoi ───────────────
do $$ declare f record; begin
  -- internes et déclencheurs : personne
  for f in select p.oid::regprocedure s from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and (p.proname like '\_%' or p.prorettype = 'trigger'::regtype or p.proname in ('initier_paiement', 'confirmer_paiement', 'envoyer_rappels', 'notifier_user')) loop
    execute format('revoke all on function %s from public, anon, authenticated', f.s);
  end loop;
  -- il faut être connecté
  for f in select p.oid::regprocedure s from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname in ('annuler_rdv','boost_offert','clients_rdv','laisser_avis','rappel','repondre_rdv','reserver','stats_pro','valider_code','payer_solde','payer_test','trancher_rdv','marquer_verse','ajouter_conge','contacts_rdv','attribuer_rdv') loop
    execute format('revoke all on function %s from public, anon', f.s);
    execute format('grant execute on function %s to authenticated', f.s);
  end loop;
end $$;
grant execute on function public.initier_paiement(uuid, uuid, text), public.confirmer_paiement(uuid, text, integer, boolean) to service_role;
alter function public.plan_effectif(public.pros) set search_path to '';

-- Le passe-droit interne ne doit pas rester ouvert après usage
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
  perform set_config('app.systeme', '', true);
  return null;
end $$;
create or replace function public.sync_email() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if new.email is distinct from old.email then
    perform set_config('app.systeme', 'oui', true);
    update public.profiles set email = new.email where id = new.id;
    perform set_config('app.systeme', '', true);
  end if;
  return new;
end $$;
