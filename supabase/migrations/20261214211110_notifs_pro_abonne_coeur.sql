
create or replace function public.suivi_notif() returns trigger language plpgsql security definer set search_path to '' as $$
declare o uuid; p text;
begin
  select owner_id into o from public.pros where id = new.pro_id;
  select coalesce(nullif(prenom,''), 'Quelqu’un') into p from public.profiles where id = new.user_id;
  if o is not null and o <> new.user_id then
    insert into public.notifs (user_id, icone, titre, texte, lien) values (o, 'story', 'Nouvel abonné', p || ' te suit. Il verra tes prochaines stories.', '/pro-abonnes/');
  end if;
  return new;
end $$;
drop trigger if exists suivi_notif on public.suivis;
create trigger suivi_notif after insert on public.suivis for each row execute function public.suivi_notif();

create or replace function public.coeur_notif() returns trigger language plpgsql security definer set search_path to '' as $$
declare o uuid;
begin
  select owner_id into o from public.stories where id = new.story_id;
  if o is not null and o <> new.user_id and not exists (
    select 1 from public.notifs where user_id = o and titre = 'Ta story plaît' and created_at > now() - interval '1 hour') then
    insert into public.notifs (user_id, icone, titre, texte, lien) values (o, 'story', 'Ta story plaît', 'Quelqu’un a mis un cœur sur ta story.', '/pro-stories/');
  end if;
  return new;
end $$;
drop trigger if exists coeur_notif on public.story_reactions;
create trigger coeur_notif after insert on public.story_reactions for each row execute function public.coeur_notif();

update public.profiles set bienvenue_envoyee = true where created_at < now() - interval '10 minutes';
