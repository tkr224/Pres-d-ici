
alter table public.notifs add column if not exists cle text;
create or replace function public.rappel(p_cle text, p_titre text, p_texte text, p_lien text, p_jours int default 3) returns boolean
language plpgsql security definer set search_path to '' as $$
begin
  if auth.uid() is null or length(p_titre) > 80 or length(p_texte) > 200 or p_lien !~ '^/[a-z0-9/_?=&-]*$' then return false; end if;
  -- max 1 rappel par jour, et pas deux fois le même pendant p_jours
  if exists (select 1 from public.notifs where user_id = auth.uid() and cle is not null and at > now() - interval '20 hours') then return false; end if;
  if exists (select 1 from public.notifs where user_id = auth.uid() and cle = p_cle and at > now() - make_interval(days => greatest(1, least(p_jours, 30)))) then return false; end if;
  insert into public.notifs (user_id, icone, titre, texte, lien, cle) values (auth.uid(), 'bulb', p_titre, p_texte, p_lien, p_cle);
  return true;
end $$;
