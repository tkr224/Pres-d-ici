
insert into storage.buckets (id, name, public) values ('identites','identites',false) on conflict do nothing;
create policy "identite_depot" on storage.objects for insert to authenticated with check (bucket_id='identites' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "identite_lire" on storage.objects for select to authenticated using (bucket_id='identites' and ((storage.foldername(name))[1] = auth.uid()::text or est_admin()));
alter table pro_prives add column if not exists piece text;

create or replace function piece_vers_pro() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.piece is not null then
    perform set_config('app.systeme','1',true);
    update pros set piece_fournie = true where id = new.pro_id;
    perform set_config('app.systeme','',true);
  end if;
  return new;
end $$;
drop trigger if exists piece_vers_pro on pro_prives;
create trigger piece_vers_pro after insert or update of piece on pro_prives for each row execute function piece_vers_pro();

create table if not exists pro_events (
  id bigserial primary key, pro_id uuid not null references pros(id) on delete cascade,
  type text not null check (type in ('vue_fiche','clic_reserver')), user_id uuid default auth.uid(), at timestamptz default now());
alter table pro_events enable row level security;
create policy "events_ajout" on pro_events for insert to authenticated with check (user_id = auth.uid());
create policy "events_lire" on pro_events for select to authenticated using (est_admin() or exists (select 1 from pros p where p.id = pro_id and p.owner_id = auth.uid()));
create index if not exists pro_events_idx on pro_events(pro_id, at);

create or replace function stats_pro(pid uuid) returns json language sql security definer set search_path=public as $$
  select case when not exists (select 1 from pros where id=pid and (owner_id=auth.uid() or est_admin())) then null else json_build_object(
    'vues', (select count(distinct coalesce(user_id::text, id::text)) from pro_events where pro_id=pid and type='vue_fiche' and at > now()-interval '7 days'),
    'clics', (select count(*) from pro_events where pro_id=pid and type='clic_reserver' and at > now()-interval '7 days'),
    'abonnes', (select count(*) from suivis where pro_id=pid),
    'nouveaux', (select count(*) from suivis where pro_id=pid and at > now()-interval '7 days'),
    'vues_stories', (select count(*) from story_vues v join stories s on s.id=v.story_id where s.pro_id=pid and v.at > now()-interval '7 days')
  ) end $$;
