
alter table public.rdvs add column if not exists mode_paiement text default 'total';
alter table public.pros add column if not exists adresse text;
do $$ declare d text; begin
  select pg_get_functiondef('public.reserver(uuid,text,timestamptz,text,text,text)'::regprocedure) into d;
  d := replace(d, 'p_note text DEFAULT NULL::text)', 'p_note text DEFAULT NULL::text, p_mode text DEFAULT ''total''::text)');
  d := replace(d, 'code_utilise, acompte, note)', 'code_utilise, acompte, note, mode_paiement)');
  d := replace(d, $r$ceil((sv->>'prix')::int * 0.5 / 1000.0)::int * 1000 + 5000, nullif(left(trim(coalesce(p_note, '')), 200), ''))$r$,
    $r$case when p_mode = 'acompte' then ceil((sv->>'prix')::int * 0.5 / 1000.0)::int * 1000 + 5000 else tot end, nullif(left(trim(coalesce(p_note, '')), 200), ''), case when p_mode = 'acompte' then 'acompte' else 'total' end)$r$);
  drop function public.reserver(uuid,text,timestamptz,text,text,text);
  execute d;
end $$;
