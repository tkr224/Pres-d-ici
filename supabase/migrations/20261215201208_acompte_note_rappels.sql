
create extension if not exists pg_cron;
alter table public.rdvs add column if not exists acompte integer, add column if not exists note text, add column if not exists rappel_veille boolean default false, add column if not exists rappel_heure boolean default false;

-- reserver : acompte 50 % du prix (+ frais de service), mot pour le pro
do $$ declare d text; begin
  select pg_get_functiondef('public.reserver(uuid,text,timestamptz,text,text)'::regprocedure) into d;
  d := replace(d, 'public.reserver(pid uuid, sid text, p_debut timestamp with time zone, p_lieu text, p_adresse text)', 'public.reserver(pid uuid, sid text, p_debut timestamp with time zone, p_lieu text, p_adresse text, p_note text DEFAULT NULL::text)');
  d := replace(d, 'insert into public.rdvs (client_id, pro_id, service_id, debut, duree, lieu, adresse, prix, frais, deplacement, total, statut, code, code_utilise)', 'insert into public.rdvs (client_id, pro_id, service_id, debut, duree, lieu, adresse, prix, frais, deplacement, total, statut, code, code_utilise, acompte, note)');
  d := replace(d, $r$tot, 'en_attente', code, false) returning id into rid;$r$, $r$tot, 'en_attente', code, false, ceil((sv->>'prix')::int * 0.5 / 1000.0)::int * 1000 + 5000, nullif(left(trim(coalesce(p_note, '')), 200), '')) returning id into rid;$r$);
  drop function public.reserver(uuid,text,timestamptz,text,text);
  execute d;
end $$;

-- rappels : la veille et 1 h avant, pour le client et le pro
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
  update public.rdvs set statut = 'annule_auto' where statut = 'en_attente' and debut < now();
end $$;
revoke execute on function public.envoyer_rappels() from public, anon, authenticated;
select cron.schedule('rappels-rdv', '*/10 * * * *', 'select public.envoyer_rappels()');
