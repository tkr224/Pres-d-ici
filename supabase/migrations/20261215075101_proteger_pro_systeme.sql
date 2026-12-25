
create or replace function public.proteger_pro() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if tg_op = 'INSERT' then
    if not public.est_admin() then new.statut := 'en_attente'; new.verifie := false; new.plan := 'gratuit'; new.mise_en_avant_jusqua := null; new.fondateur := true; new.plan_jusqua := null; new.boost_offert_le := null; end if;
    new.owner_id := coalesce(new.owner_id, (select auth.uid()));
    return new;
  end if;
  if not public.est_admin() and coalesce(current_setting('app.systeme', true), '') <> 'oui' then
    new.statut := old.statut; new.verifie := old.verifie; new.plan := old.plan; new.plan_jusqua := old.plan_jusqua; new.mise_en_avant_jusqua := old.mise_en_avant_jusqua; new.fondateur := old.fondateur; new.owner_id := old.owner_id; new.reactivite := old.reactivite; new.boost_offert_le := old.boost_offert_le;
  end if;
  return new;
end $$;
