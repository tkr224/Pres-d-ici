
create table if not exists public.reglages (cle text primary key, valeur jsonb not null);
alter table public.reglages enable row level security;
drop policy if exists reglages_lire on public.reglages;
create policy reglages_lire on public.reglages for select using (true);
drop policy if exists reglages_admin on public.reglages;
create policy reglages_admin on public.reglages for all using (public.est_admin()) with check (public.est_admin());
insert into public.reglages values ('reservation_ouverte', 'false') on conflict do nothing;

create or replace function public.notifier_user(u uuid, ic text, ti text, tx text, li text) returns void language sql security definer set search_path to '' as $$
  insert into public.notifs (user_id, icone, titre, texte, lien) values (u, ic, ti, tx, li) $$;
revoke execute on function public.notifier_user(uuid, text, text, text, text) from public, anon, authenticated;

-- Demande de réservation
create or replace function public.reserver(pid uuid, sid text, p_debut timestamptz, p_lieu text, p_adresse text) returns json
language plpgsql security definer set search_path to '' as $$
declare p public.pros; sv jsonb; h jsonb; jour int; m_deb int; m_fin int; c public.profiles; rid uuid; code text; dep int; tot int; d text;
begin
  select * into c from public.profiles where id = auth.uid();
  if c.id is null then return json_build_object('erreur', 'Connecte-toi d’abord.'); end if;
  if c.suspendu then return json_build_object('erreur', 'Ton compte est suspendu.'); end if;
  if not coalesce((select valeur::text = 'true' from public.reglages where cle = 'reservation_ouverte'), false) and c.role <> 'admin' then
    return json_build_object('erreur', 'Les réservations ouvrent bientôt.'); end if;
  select * into p from public.pros where id = pid and statut = 'valide';
  if p.id is null then return json_build_object('erreur', 'Ce pro n’est pas disponible.'); end if;
  if p.owner_id = c.id then return json_build_object('erreur', 'Tu ne peux pas réserver chez toi-même.'); end if;
  if c.id = any(coalesce(p.bloques, '{}')) then return json_build_object('erreur', 'Ce pro ne prend pas tes réservations.'); end if;
  select x into sv from jsonb_array_elements(p.services) x where x->>'id' = sid;
  if sv is null then return json_build_object('erreur', 'Service introuvable.'); end if;
  if p_lieu not in ('salon', 'domicile') or (p_lieu = 'salon' and not p.salon) or (p_lieu = 'domicile' and not p.domicile) then return json_build_object('erreur', 'Lieu non proposé par ce pro.'); end if;
  if p_lieu = 'domicile' and length(trim(coalesce(p_adresse, ''))) < 4 then return json_build_object('erreur', 'Indique ton adresse.'); end if;
  if p_debut < now() + interval '30 minutes' then return json_build_object('erreur', 'Choisis une heure au moins 30 min plus tard.'); end if;
  if p_debut > now() + interval '30 days' then return json_build_object('erreur', 'Réserve au maximum 30 jours à l’avance.'); end if;
  -- horaires (heure de Conakry = UTC)
  jour := extract(dow from p_debut at time zone 'UTC'); h := p.horaires -> jour;
  d := to_char(p_debut at time zone 'UTC', 'YYYY-MM-DD');
  if h is null or not (h->>'ouvert')::boolean or d = any(coalesce(p.jours_off, '{}')) then return json_build_object('erreur', 'Le pro est fermé ce jour-là.'); end if;
  m_deb := extract(hour from p_debut at time zone 'UTC') * 60 + extract(minute from p_debut at time zone 'UTC');
  m_fin := m_deb + (sv->>'duree')::int;
  if m_deb < split_part(h->>'debut', ':', 1)::int * 60 + split_part(h->>'debut', ':', 2)::int or m_fin > split_part(h->>'fin', ':', 1)::int * 60 + split_part(h->>'fin', ':', 2)::int then
    return json_build_object('erreur', 'En dehors des horaires du pro.'); end if;
  if p.pause is not null and m_deb < split_part(p.pause->>'fin', ':', 1)::int * 60 + split_part(p.pause->>'fin', ':', 2)::int and m_fin > split_part(p.pause->>'debut', ':', 1)::int * 60 + split_part(p.pause->>'debut', ':', 2)::int then
    return json_build_object('erreur', 'Ce créneau tombe sur la pause du pro.'); end if;
  update public.rdvs set statut = 'annule_auto' where pro_id = pid and statut = 'en_attente' and debut < now();
  if exists (select 1 from public.rdvs where pro_id = pid and statut in ('en_attente', 'confirme') and debut < p_debut + make_interval(mins => (sv->>'duree')::int) and debut + make_interval(mins => duree) > p_debut) then
    return json_build_object('erreur', 'Ce créneau vient d’être pris. Choisis une autre heure.'); end if;
  if (select count(*) from public.rdvs where client_id = c.id and statut = 'en_attente') >= 3 then return json_build_object('erreur', 'Tu as déjà 3 demandes en attente.'); end if;
  dep := case when p_lieu = 'domicile' then coalesce(p.frais_deplacement, 0) else 0 end;
  tot := (sv->>'prix')::int + dep + 5000;
  code := lpad((floor(random() * 1000000))::int::text, 6, '0');
  insert into public.rdvs (client_id, pro_id, service_id, debut, duree, lieu, adresse, prix, frais, deplacement, total, statut, code, code_utilise)
  values (c.id, pid, sid, p_debut, (sv->>'duree')::int, p_lieu, nullif(trim(p_adresse), ''), (sv->>'prix')::int, 5000, dep, tot, 'en_attente', code, false) returning id into rid;
  perform public.notifier_user(p.owner_id, 'calendar', 'Nouvelle demande', c.prenom || ' veut « ' || (sv->>'nom') || ' » le ' || to_char(p_debut at time zone 'UTC', 'DD/MM à HH24:MI') || '. Accepte ou refuse.', '/pro/');
  return json_build_object('id', rid);
end $$;

-- Le pro accepte ou refuse
create or replace function public.repondre_rdv(rid uuid, accepter boolean) returns text language plpgsql security definer set search_path to '' as $$
declare r public.rdvs; p public.pros;
begin
  select * into r from public.rdvs where id = rid; select * into p from public.pros where id = r.pro_id;
  if p.owner_id is distinct from auth.uid() then return 'Pas autorisé.'; end if;
  if r.statut <> 'en_attente' then return 'Cette demande n’est plus en attente.'; end if;
  if r.debut < now() then update public.rdvs set statut = 'annule_auto' where id = rid; return 'Trop tard, l’heure est passée.'; end if;
  update public.rdvs set statut = case when accepter then 'confirme' else 'refuse' end, reponse_pro = case when accepter then 'oui' else 'non' end where id = rid;
  perform public.notifier_user(r.client_id, case when accepter then 'check' else 'x' end, case when accepter then 'RDV confirmé' else 'Demande refusée' end,
    case when accepter then p.nom || ' t’attend le ' || to_char(r.debut at time zone 'UTC', 'DD/MM à HH24:MI') || '. Montre ton QR au pro.' else p.nom || ' ne peut pas à cette heure. Essaie un autre créneau.' end, '/rdv/?id=' || rid);
  return null;
end $$;

-- Annuler (client ou pro)
create or replace function public.annuler_rdv(rid uuid) returns text language plpgsql security definer set search_path to '' as $$
declare r public.rdvs; p public.pros; client boolean;
begin
  select * into r from public.rdvs where id = rid; select * into p from public.pros where id = r.pro_id;
  client := r.client_id = auth.uid();
  if not client and p.owner_id is distinct from auth.uid() then return 'Pas autorisé.'; end if;
  if r.statut not in ('en_attente', 'confirme') then return 'Ce RDV ne peut plus être annulé.'; end if;
  update public.rdvs set statut = 'annule', reponse_client = case when client then 'non' else reponse_client end where id = rid;
  if client then perform public.notifier_user(p.owner_id, 'x', 'RDV annulé', 'Le client a annulé le RDV du ' || to_char(r.debut at time zone 'UTC', 'DD/MM à HH24:MI') || '.', '/pro/');
  else perform public.notifier_user(r.client_id, 'x', 'RDV annulé par le pro', p.nom || ' a dû annuler ton RDV du ' || to_char(r.debut at time zone 'UTC', 'DD/MM à HH24:MI') || '. Désolé !', '/rdv/?id=' || rid); end if;
  return null;
end $$;

-- Le pro valide le code du client au RDV
create or replace function public.valider_code(p_code text) returns json language plpgsql security definer set search_path to '' as $$
declare r public.rdvs; p public.pros; c text;
begin
  select * into p from public.pros where owner_id = auth.uid() limit 1;
  if p.id is null then return json_build_object('erreur', 'Réservé aux pros.'); end if;
  select * into r from public.rdvs where pro_id = p.id and code = regexp_replace(p_code, '\D', '', 'g') order by debut desc limit 1;
  if r.id is null then return json_build_object('erreur', 'Code inconnu. Vérifie les chiffres.'); end if;
  if r.code_utilise then return json_build_object('erreur', 'Ce QR a déjà été utilisé.'); end if;
  if r.statut <> 'confirme' then return json_build_object('erreur', 'Ce RDV n’est pas confirmé.'); end if;
  if now() < r.debut - interval '3 hours' or now() > r.debut + interval '1 day' then return json_build_object('erreur', 'Ce QR est valable le jour du RDV seulement.'); end if;
  update public.rdvs set statut = 'termine', code_utilise = true where id = r.id;
  select prenom into c from public.profiles where id = r.client_id;
  perform public.notifier_user(r.client_id, 'star', 'Merci pour ta visite', 'Comment ça s’est passé chez ' || p.nom || ' ? Laisse un avis.', '/avis/?rdv=' || r.id);
  return json_build_object('ok', true, 'client', c, 'service', (select x->>'nom' from jsonb_array_elements(p.services) x where x->>'id' = r.service_id), 'total', r.total);
end $$;

-- Avis du client après un RDV validé
create or replace function public.laisser_avis(rid uuid, p_note int, p_tags text[], p_texte text) returns text language plpgsql security definer set search_path to '' as $$
declare r public.rdvs; pr text; o uuid;
begin
  select * into r from public.rdvs where id = rid and client_id = auth.uid();
  if r.id is null then return 'RDV introuvable.'; end if;
  if r.statut <> 'termine' then return 'L’avis s’ouvre après le RDV validé par QR.'; end if;
  if r.avis_fait then return 'Tu as déjà laissé un avis.'; end if;
  if p_note < 1 or p_note > 5 then return 'Note entre 1 et 5.'; end if;
  select prenom into pr from public.profiles where id = auth.uid();
  insert into public.avis (rdv_id, pro_id, client_id, prenom, note, tags, texte) values (rid, r.pro_id, auth.uid(), pr, p_note, coalesce(p_tags, '{}'), left(coalesce(p_texte, ''), 500));
  update public.rdvs set avis_fait = true where id = rid;
  select owner_id into o from public.pros where id = r.pro_id;
  perform public.notifier_user(o, 'star', 'Nouvel avis ' || repeat('★', p_note), pr || ' a laissé un avis sur ta fiche.', '/fiche/?id=' || r.pro_id);
  return null;
end $$;

-- Infos des clients pour le pro (téléphone seulement si RDV confirmé)
create or replace function public.clients_rdv() returns table (rdv_id uuid, prenom text, nom text, photo text, tel text) language sql security definer set search_path to '' as $$
  select r.id, c.prenom, c.nom, c.photo, case when r.statut = 'confirme' then c.tel else null end
  from public.rdvs r join public.pros p on p.id = r.pro_id join public.profiles c on c.id = r.client_id
  where p.owner_id = auth.uid() and r.debut > now() - interval '30 days' $$;
