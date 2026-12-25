
alter table public.pros add column if not exists boost_offert_le timestamptz;

-- plan réellement actif (un plan offert expiré redevient gratuit)
create or replace function public.plan_effectif(p public.pros) returns text language sql stable as $$
  select case when p.plan <> 'gratuit' and p.plan_jusqua is not null and p.plan_jusqua < now() then 'gratuit' else p.plan end $$;

-- Solo : 3 stories à la une max
create or replace function public.limite_une() returns trigger language plpgsql security definer set search_path to '' as $$
declare pl text; n int;
begin
  if new.a_la_une and (tg_op = 'INSERT' or not old.a_la_une) then
    select public.plan_effectif(p) into pl from public.pros p where p.id = new.pro_id;
    select count(*) into n from public.stories where pro_id = new.pro_id and a_la_une and id <> new.id;
    if pl = 'gratuit' and n >= 3 then raise exception 'Formule Solo : 3 stories à la une maximum. Passe à Plus pour en épingler plus.'; end if;
  end if;
  return new;
end $$;
drop trigger if exists limite_une on public.stories;
create trigger limite_une before insert or update on public.stories for each row execute function public.limite_une();

-- Équipe : 1 boost de 7 jours offert par mois
create or replace function public.boost_offert(pid uuid) returns text language plpgsql security definer set search_path to '' as $$
declare p public.pros;
begin
  select * into p from public.pros where id = pid and owner_id = auth.uid();
  if p.id is null then return 'Pro introuvable.'; end if;
  if public.plan_effectif(p) <> 'salon' then return 'Réservé à la formule Équipe.'; end if;
  if p.boost_offert_le is not null and p.boost_offert_le > now() - interval '30 days' then return 'Boost du mois déjà utilisé. Prochain le ' || to_char(p.boost_offert_le + interval '30 days', 'DD/MM') || '.'; end if;
  perform set_config('app.systeme','oui',true);
  update public.pros set mise_en_avant_jusqua = greatest(coalesce(mise_en_avant_jusqua, now()), now()) + interval '7 days', boost_offert_le = now() where id = pid;
  perform set_config('app.systeme','',true);
  return null;
end $$;

-- stats sur N jours (30 jours réservés à Plus et Équipe)
create or replace function public.stats_pro(pid uuid, jours int default 7) returns json language sql security definer set search_path=public as $$
  select case when not exists (select 1 from pros where id=pid and (owner_id=auth.uid() or est_admin())) then null else (
    with d as (select make_interval(days => case when jours > 7 and (select plan_effectif(p) from pros p where p.id = pid) = 'gratuit' then 7 else least(jours, 90) end) as i)
    select json_build_object(
    'vues', (select count(distinct coalesce(user_id::text, id::text)) from pro_events, d where pro_id=pid and type='vue_fiche' and at > now()-d.i),
    'clics', (select count(*) from pro_events, d where pro_id=pid and type='clic_reserver' and at > now()-d.i),
    'abonnes', (select count(*) from suivis where pro_id=pid),
    'nouveaux', (select count(*) from suivis, d where pro_id=pid and at > now()-d.i),
    'vues_stories', (select count(*) from story_vues v join stories s on s.id=v.story_id, d where s.pro_id=pid and v.at > now()-d.i),
    'jours', (select extract(day from d.i)::int from d)
  )) end $$;
