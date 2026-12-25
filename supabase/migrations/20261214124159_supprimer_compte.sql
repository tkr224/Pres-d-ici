create or replace function public.supprimer_mon_compte() returns void language plpgsql security definer set search_path = '' as $$
begin
  if (select auth.uid()) is null then raise exception 'non connecté'; end if;
  delete from auth.users where id = (select auth.uid());
end $$;
revoke execute on function public.supprimer_mon_compte() from public, anon;
grant execute on function public.supprimer_mon_compte() to authenticated;