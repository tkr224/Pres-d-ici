update public.pros set frais_deplacement = 0 where frais_deplacement <> 0;
do $$ declare d text; begin
  select pg_get_functiondef('public.reserver(uuid,text,timestamptz,text,text)'::regprocedure) into d;
  d := replace(d, $r$dep := case when p_lieu = 'domicile' then coalesce(p.frais_deplacement, 0) else 0 end;$r$, 'dep := 0;');
  execute d;
end $$;