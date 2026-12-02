-- Anuncios gratis con tu marca (estilo Holo): el visitante deja su web o Instagram y JCraft le prepara
-- su Brand DNA y 4 anuncios de muestra. NO es automático: Jhon pide en Claude «procesa las solicitudes»,
-- Claude genera todo con la skill jcraft-brand-dna-content, Jhon revisa y envía. Nada sale sin su visto bueno.
-- El público NO escribe directo en la tabla: todo entra por la función «anuncios-gratis». Solo los administradores leen.
create table public.solicitudes_anuncios (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  negocio text not null check (char_length(negocio) between 2 and 120),
  nombre text not null check (char_length(nombre) between 2 and 80),
  whatsapp text check (char_length(whatsapp) <= 30),
  email text check (char_length(email) <= 160),
  web text check (char_length(web) <= 200),
  instagram text check (char_length(instagram) <= 120),
  objetivo text check (char_length(objetivo) <= 40),
  acepta_datos boolean not null check (acepta_datos),
  estado text not null default 'nuevo' check (estado in ('nuevo','en_proceso','listo','enviado','descartado')),
  entrega_url text check (char_length(entrega_url) <= 300),
  notas text,
  constraint solicitudes_anuncios_contacto check (coalesce(whatsapp,'') <> '' or coalesce(email,'') <> ''),
  constraint solicitudes_anuncios_presencia check (coalesce(web,'') <> '' or coalesce(instagram,'') <> '')
);
alter table public.solicitudes_anuncios enable row level security;
revoke all on public.solicitudes_anuncios from anon, authenticated;
grant select, update, delete on public.solicitudes_anuncios to authenticated;
create policy "admins leen solicitudes_anuncios" on public.solicitudes_anuncios for select to authenticated using (public.is_admin());
create policy "admins actualizan solicitudes_anuncios" on public.solicitudes_anuncios for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "admins borran solicitudes_anuncios" on public.solicitudes_anuncios for delete to authenticated using (public.is_admin());
create index solicitudes_anuncios_created_at_idx on public.solicitudes_anuncios (created_at desc);

-- Aviso al celular (ntfy, mismo canal del portal y del diagnóstico): solo el negocio, nunca datos de contacto.
create or replace function public.solicitudes_anuncios_notify()
returns trigger language plpgsql security definer set search_path = public as $$
declare topic text;
begin
  select value into topic from public.settings where key = 'ntfy_topic';
  if topic is null then return new; end if;
  perform net.http_post(
    url := 'https://ntfy.sh/',
    body := jsonb_build_object('topic', topic, 'title', 'Nueva solicitud de anuncios gratis',
      'message', format('🎨 %s pidió sus anuncios con su marca. Dile a Claude: «procesa las solicitudes de anuncios».', new.negocio),
      'tags', jsonb_build_array('art')),
    headers := '{"Content-Type": "application/json"}'::jsonb
  );
  return new;
end $$;
revoke execute on function public.solicitudes_anuncios_notify() from public, anon, authenticated;
create trigger solicitudes_anuncios_notify after insert on public.solicitudes_anuncios for each row execute function public.solicitudes_anuncios_notify();
