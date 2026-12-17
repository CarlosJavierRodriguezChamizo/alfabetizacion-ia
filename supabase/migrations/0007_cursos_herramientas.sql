-- Cursos de herramientas (ChatGPT, Claude, Copilot), decisión del propietario del 17-12-2026.
-- Guardan su avance en public.progreso como el curso principal, con slugs que empiezan por letra
-- («chatgpt-inicial-01-primeros-pasos»). Los del curso principal empiezan por número («01-que-es-la-ia»).
-- «completados» sigue contando solo el curso principal, que es el que lleva al certificado;
-- «herramientas» cuenta los módulos hechos de los cursos de herramientas.
create or replace function public.equipo(p_empresa uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', u.id, 'email', u.email, 'nombre', u.nombre, 'rol', u.rol, 'itinerario', u.itinerario, 'invitado_en', u.invitado_en,
    'completados', (select count(*) from public.progreso where usuario_id = u.id and modulo_slug ~ '^[0-9]'),
    'herramientas', (select count(*) from public.progreso where usuario_id = u.id and modulo_slug !~ '^[0-9]'),
    'ultimo', (select max(completado_en) from public.progreso where usuario_id = u.id),
    'nota', (select max(nota) from public.evaluaciones where usuario_id = u.id and aprobado),
    'certificado', (select jsonb_build_object('codigo', codigo, 'fecha', fecha, 'horas', horas, 'contenidos', contenidos, 'nombre', nombre)
                    from public.certificados where usuario_id = u.id order by fecha desc limit 1)
  ) order by u.invitado_en, u.email), '[]') from public.usuarios u where u.empresa_id = p_empresa $$;
