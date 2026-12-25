
create or replace function public.coeur_notif() returns trigger language plpgsql security definer set search_path to '' as $$
declare o uuid;
begin
  select owner_id into o from public.stories where id = new.story_id;
  if o is not null and o <> new.user_id and not exists (
    select 1 from public.notifs where user_id = o and titre = 'Ta story plaît' and at > now() - interval '1 hour') then
    insert into public.notifs (user_id, icone, titre, texte, lien) values (o, 'story', 'Ta story plaît', 'Quelqu’un a mis un cœur sur ta story.', '/pro-stories/');
  end if;
  return new;
end $$;
