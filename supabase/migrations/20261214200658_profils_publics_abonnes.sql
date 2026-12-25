create or replace function public.profils_publics(ids uuid[]) returns table(id uuid, prenom text, username text, photo text) language sql security definer set search_path to '' stable as $$
  select p.id, p.prenom, p.username, p.photo from public.profiles p
  where p.id = any(ids) and (public.est_admin() or exists (
    select 1 from public.suivis s join public.pros r on r.id = s.pro_id where s.user_id = p.id and r.owner_id = auth.uid()));
$$;
revoke all on function public.profils_publics(uuid[]) from public, anon;
grant execute on function public.profils_publics(uuid[]) to authenticated;