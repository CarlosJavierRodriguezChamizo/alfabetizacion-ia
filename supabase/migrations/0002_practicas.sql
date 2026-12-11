-- Prácticas guiadas del aula: lo que escribe cada persona. Solo lo lee ella; su empresa ve el avance, no el texto.
create table public.practicas (
  usuario_id uuid references public.usuarios (id) on delete cascade,
  modulo_slug text not null,
  practica_id text not null,
  respuestas jsonb not null check (length(respuestas::text) < 20000),
  guardada timestamptz not null default now(),
  enviada timestamptz,
  primary key (usuario_id, modulo_slug, practica_id)
);
alter table public.practicas enable row level security;
revoke all on public.practicas from anon, authenticated;
grant select on public.practicas to authenticated;
create policy propio on public.practicas for select to authenticated using (usuario_id = (select auth.uid()));

-- Guardar un borrador de algo ya enviado no lo devuelve a pendiente.
-- De paso se borra lo de las empresas cuya licencia acabó hace más de 90 días.
create function public.guardar_practica(p_usuario uuid, p_modulo text, p_practica text, p_respuestas jsonb, p_enviar boolean) returns void
language sql security definer set search_path = '' as $$
  delete from public.practicas b using public.usuarios u where u.id = b.usuario_id and u.id <> p_usuario
    and not exists (select 1 from public.licencias l where l.empresa_id = u.empresa_id and l.fin > now() - interval '90 days');
  insert into public.practicas as a (usuario_id, modulo_slug, practica_id, respuestas, enviada)
    values (p_usuario, p_modulo, p_practica, p_respuestas, case when p_enviar then now() end)
    on conflict (usuario_id, modulo_slug, practica_id) do update
      set respuestas = excluded.respuestas, guardada = now(), enviada = coalesce(a.enviada, excluded.enviada) $$;

create function public.mis_practicas(p_usuario uuid, p_modulo text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(practica_id, jsonb_build_object('respuestas', respuestas, 'enviada', enviada is not null)), '{}')
  from public.practicas where usuario_id = p_usuario and modulo_slug = p_modulo $$;

revoke all on function public.guardar_practica(uuid, text, text, jsonb, boolean), public.mis_practicas(uuid, text) from public, anon, authenticated;
grant execute on function public.guardar_practica(uuid, text, text, jsonb, boolean), public.mis_practicas(uuid, text) to service_role;

-- Vídeos del curso: privados. Se ven con enlaces firmados que caducan, creados por /api/modulo.
do $$ begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
      values ('curso', 'curso', false, 52428800, array['video/mp4']) on conflict (id) do nothing;
  end if;
end $$;
