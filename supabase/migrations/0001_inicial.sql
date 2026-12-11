-- Alfabetización en IA — esquema inicial (docs/DEFINICION-FUNCIONAL.md, sección 4).
-- Regla: el navegador solo usa Supabase para la sesión. Todos los datos pasan por /api con
-- service_role y por las funciones de abajo, cada una en una transacción. RLS queda como
-- segunda barrera por si algún día se lee directamente.

create schema if not exists privado;

create table public.empresas (
  id uuid primary key default gen_random_uuid(),
  razon_social text not null,
  cif text,
  sector text,
  plantilla_rango text,
  onboarding jsonb not null default '{}',
  stripe_customer_id text,
  creada timestamptz not null default now()
);
create table public.usuarios (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique check (email = lower(email)),
  nombre text,
  empresa_id uuid references public.empresas (id) on delete cascade,
  rol text not null default 'alumno' check (rol in ('owner', 'admin_empresa', 'alumno')),
  itinerario text not null default 'general' check (itinerario in ('general', 'direccion', 'comercial', 'administracion', 'atencion')),
  invitado_en timestamptz not null default now()
);
create index on public.usuarios (empresa_id);
create table public.pedidos (
  id uuid primary key default gen_random_uuid(),
  stripe_session_id text not null unique,
  stripe_event_id text not null unique,
  empresa_id uuid references public.empresas (id) on delete set null,
  plan text not null check (plan in ('equipo', 'empresa', 'grande')),
  importe_cent integer not null,
  iva_cent integer not null default 0,
  ref_partner text,
  origen text,
  bienvenida_enviada timestamptz,
  creado timestamptz not null default now()
);
create table public.licencias (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references public.empresas (id) on delete cascade,
  plan text not null,
  plazas integer not null check (plazas > 0),
  inicio timestamptz not null default now(),
  fin timestamptz not null,
  pedido_id uuid unique references public.pedidos (id)
);
create index on public.licencias (empresa_id, fin);
create table public.progreso (
  usuario_id uuid references public.usuarios (id) on delete cascade,
  modulo_slug text not null,
  completado_en timestamptz not null default now(),
  primary key (usuario_id, modulo_slug)
);
create table public.evaluaciones (
  id uuid primary key default gen_random_uuid(),
  usuario_id uuid not null references public.usuarios (id) on delete cascade,
  nota integer,
  aprobado boolean,
  fecha timestamptz not null default now(),
  preguntas jsonb not null
);
create index on public.evaluaciones (usuario_id, fecha desc);
-- Nombre, empresa y contenidos se copian: un certificado emitido no cambia si cambia el curso.
create table public.certificados (
  codigo text primary key,
  usuario_id uuid references public.usuarios (id) on delete set null,
  empresa_id uuid references public.empresas (id) on delete set null,
  nombre text not null,
  empresa_nombre text not null,
  fecha timestamptz not null default now(),
  horas numeric(4, 1) not null,
  version_curso text not null,
  contenidos jsonb not null,
  unique (usuario_id, version_curso)
);
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  origen text not null,
  diagnostico jsonb,
  consentimiento_comercial boolean not null default false,
  estado text not null default 'nuevo',
  creado timestamptz not null default now()
);
create table public.partners (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  email text not null,
  codigo text unique,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'activo', 'baja')),
  comision_pct numeric(4, 1) not null default 20
);
create table public.referidos (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid not null references public.partners (id),
  pedido_id uuid not null unique references public.pedidos (id),
  comision_cent integer not null,
  liquidado boolean not null default false
);
create table public.borradores (
  id uuid primary key default gen_random_uuid(),
  tipo text not null,
  destinatario_ref uuid,
  asunto text not null,
  cuerpo text not null,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'enviado', 'descartado')),
  creado timestamptz not null default now()
);
create table public.eventos (
  id bigint generated always as identity primary key,
  nombre text not null,
  ruta text,
  sesion_anon text,
  props jsonb not null default '{}',
  creado timestamptz not null default now()
);
create index on public.eventos (nombre, creado);
create table privado.limites (
  clave text not null,
  ventana timestamptz not null,
  usos integer not null default 1,
  primary key (clave, ventana)
);

-- ── RLS ────────────────────────────────────────────────────────────────────
create function privado.mi_rol() returns text language sql stable security definer set search_path = '' as
  $$ select rol from public.usuarios where id = auth.uid() $$;
create function privado.mi_empresa() returns uuid language sql stable security definer set search_path = '' as
  $$ select empresa_id from public.usuarios where id = auth.uid() $$;
grant usage on schema privado to authenticated;
revoke all on function privado.mi_rol(), privado.mi_empresa() from public;
grant execute on function privado.mi_rol(), privado.mi_empresa() to authenticated;

do $$
declare t text;
begin
  foreach t in array array['empresas','usuarios','pedidos','licencias','progreso','evaluaciones','certificados','leads','partners','referidos','borradores','eventos'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('create policy owner_lee on public.%I for select to authenticated using ((select privado.mi_rol()) = ''owner'')', t);
  end loop;
end $$;
alter table privado.limites enable row level security;

create policy propia on public.empresas for select to authenticated using (id = (select privado.mi_empresa()));
create policy propio on public.usuarios for select to authenticated using (id = (select auth.uid()));
create policy de_mi_empresa on public.usuarios for select to authenticated
  using ((select privado.mi_rol()) = 'admin_empresa' and empresa_id = (select privado.mi_empresa()));
create policy de_mi_empresa on public.licencias for select to authenticated using (empresa_id = (select privado.mi_empresa()));
create policy de_mi_empresa on public.pedidos for select to authenticated
  using ((select privado.mi_rol()) = 'admin_empresa' and empresa_id = (select privado.mi_empresa()));
create policy propio on public.progreso for select to authenticated using (usuario_id = (select auth.uid()));
create policy propio on public.certificados for select to authenticated using (usuario_id = (select auth.uid()));
create policy de_mi_empresa on public.certificados for select to authenticated
  using ((select privado.mi_rol()) = 'admin_empresa' and empresa_id = (select privado.mi_empresa()));
-- evaluaciones: sin lectura directa, para que nadie vea las preguntas de un intento abierto.

-- ── Funciones (solo service_role) ──────────────────────────────────────────

-- true si el envío cabe en el límite. La clave llega ya cifrada (nunca una IP en claro).
create function public.limitar(p_clave text, p_max integer, p_ventana_s integer) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_usos integer;
        v_ventana timestamptz := to_timestamp(floor(extract(epoch from now()) / p_ventana_s) * p_ventana_s);
begin
  delete from privado.limites where ventana < now() - interval '2 days';
  insert into privado.limites as l (clave, ventana) values (p_clave, v_ventana)
    on conflict (clave, ventana) do update set usos = l.usos + 1 returning usos into v_usos;
  return v_usos <= p_max;
end $$;

-- Alta del pedido, la empresa y la licencia. Repetir el mismo pago devuelve lo ya creado.
create function public.registrar_pago(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_email text := lower(p ->> 'email');
  v_pedido public.pedidos;
  v_usuario public.usuarios;
  v_empresa uuid;
  v_inicio timestamptz := now();
  v_actual record;
  v_partner public.partners;
begin
  perform pg_advisory_xact_lock(hashtext(p ->> 'session_id'));
  select * into v_pedido from public.pedidos where stripe_session_id = p ->> 'session_id' or stripe_event_id = p ->> 'event_id';
  if found then
    return jsonb_build_object('nuevo', false, 'pedido_id', v_pedido.id, 'empresa_id', v_pedido.empresa_id,
      'bienvenida_enviada', v_pedido.bienvenida_enviada is not null);
  end if;

  select * into v_usuario from public.usuarios where email = v_email;
  -- Solo quien ya administra una empresa renueva o amplía la suya. Un alumno que compra
  -- abre una empresa nueva: pagar no puede dar acceso a los datos de otra.
  if v_usuario.rol = 'admin_empresa' and v_usuario.empresa_id is not null then
    v_empresa := v_usuario.empresa_id;
    update public.empresas set stripe_customer_id = coalesce(p ->> 'customer_id', stripe_customer_id) where id = v_empresa;
    select plazas, fin into v_actual from public.licencias
      where empresa_id = v_empresa and fin > now() order by plazas desc, fin desc limit 1;
    -- Renovar (igual o menos plazas) empalma con la vigente; ampliar empieza hoy.
    if found and (p ->> 'plazas')::integer <= v_actual.plazas then v_inicio := v_actual.fin; end if;
  else
    insert into public.empresas (razon_social, cif, stripe_customer_id)
      values (p ->> 'razon_social', p ->> 'cif', p ->> 'customer_id') returning id into v_empresa;
  end if;

  insert into public.pedidos (stripe_session_id, stripe_event_id, empresa_id, plan, importe_cent, iva_cent, ref_partner, origen)
    values (p ->> 'session_id', p ->> 'event_id', v_empresa, p ->> 'plan', (p ->> 'importe_cent')::integer,
            (p ->> 'iva_cent')::integer, p ->> 'ref', p ->> 'origen') returning * into v_pedido;
  insert into public.licencias (empresa_id, plan, plazas, inicio, fin, pedido_id)
    values (v_empresa, p ->> 'plan', (p ->> 'plazas')::integer, v_inicio, v_inicio + make_interval(months => (p ->> 'meses')::integer), v_pedido.id);

  select * into v_partner from public.partners where codigo = p ->> 'ref' and estado = 'activo';
  if found then
    insert into public.referidos (partner_id, pedido_id, comision_cent)
      values (v_partner.id, v_pedido.id, round(v_pedido.importe_cent * v_partner.comision_pct / 100));
  end if;
  insert into public.eventos (nombre, props) values ('pago_ok', jsonb_build_object('plan', p ->> 'plan'));
  return jsonb_build_object('nuevo', true, 'pedido_id', v_pedido.id, 'empresa_id', v_empresa, 'bienvenida_enviada', false);
end $$;

-- Enlaza al comprador con su empresa. Devuelve false si ya es alumno de otra (lo resuelve el propietario).
create function public.vincular_admin(p_usuario uuid, p_email text, p_nombre text, p_empresa uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v public.usuarios;
begin
  select * into v from public.usuarios where id = p_usuario;
  if found and v.empresa_id is not null and v.empresa_id <> p_empresa then return false; end if;
  insert into public.usuarios (id, email, nombre, empresa_id, rol) values (p_usuario, lower(p_email), p_nombre, p_empresa, 'admin_empresa')
    on conflict (id) do update set empresa_id = excluded.empresa_id,
      rol = case when public.usuarios.rol = 'owner' then 'owner' else 'admin_empresa' end;
  return true;
end $$;

create function public.marcar_bienvenida(p_pedido uuid) returns void
language sql security definer set search_path = '' as
  $$ update public.pedidos set bienvenida_enviada = now() where id = p_pedido $$;

create function privado.licencia_activa(p_empresa uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('plan', plan, 'plazas', plazas,
    'fin', (select max(fin) from public.licencias where empresa_id = p_empresa))
  from public.licencias where empresa_id = p_empresa and inicio <= now() and fin > now() order by plazas desc limit 1 $$;

-- Todo lo que el aula necesita saber de quien ha entrado.
create function public.perfil(p_usuario uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', u.id, 'email', u.email, 'nombre', u.nombre, 'rol', u.rol, 'itinerario', u.itinerario,
    'empresa', jsonb_build_object('id', e.id, 'razon_social', e.razon_social, 'cif', e.cif, 'sector', e.sector,
      'onboarding', e.onboarding, 'stripe_customer_id', e.stripe_customer_id),
    'licencia', privado.licencia_activa(u.empresa_id),
    'completados', coalesce((select jsonb_agg(modulo_slug) from public.progreso where usuario_id = u.id), '[]'),
    'certificado', (select jsonb_build_object('codigo', codigo, 'fecha', fecha, 'version', version_curso)
                    from public.certificados where usuario_id = u.id order by fecha desc limit 1))
  from public.usuarios u left join public.empresas e on e.id = u.empresa_id where u.id = p_usuario $$;

create function public.existe_usuario(p_email text) returns boolean language sql stable security definer set search_path = '' as
  $$ select exists (select 1 from public.usuarios where email = lower(p_email)) $$;

-- El nombre va en el certificado: se fija antes de emitirlo y no cambia después.
create function public.guardar_nombre(p_usuario uuid, p_nombre text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.usuarios set nombre = p_nombre where id = p_usuario
    and not exists (select 1 from public.certificados where usuario_id = p_usuario);
  return found;
end $$;

create function public.invitar(p_empresa uuid, p_usuario uuid, p_email text, p_itinerario text) returns text
language plpgsql security definer set search_path = '' as $$
declare v_plazas integer; v_previo public.usuarios;
begin
  perform 1 from public.empresas where id = p_empresa for update;
  select * into v_previo from public.usuarios where email = lower(p_email);
  if found then
    if v_previo.empresa_id is distinct from p_empresa then return 'otra_empresa'; end if;
    update public.usuarios set itinerario = p_itinerario where id = v_previo.id;
    return 'reenviada';
  end if;
  v_plazas := (privado.licencia_activa(p_empresa) ->> 'plazas')::integer;
  if v_plazas is null then return 'sin_licencia'; end if;
  if (select count(*) from public.usuarios where empresa_id = p_empresa) >= v_plazas then return 'sin_plazas'; end if;
  insert into public.usuarios (id, email, empresa_id, rol, itinerario) values (p_usuario, lower(p_email), p_empresa, 'alumno', p_itinerario);
  insert into public.eventos (nombre) values ('invitacion_enviada');
  return 'invitada';
end $$;

create function public.equipo(p_empresa uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id', u.id, 'email', u.email, 'nombre', u.nombre, 'rol', u.rol, 'itinerario', u.itinerario, 'invitado_en', u.invitado_en,
    'completados', (select count(*) from public.progreso where usuario_id = u.id),
    'ultimo', (select max(completado_en) from public.progreso where usuario_id = u.id),
    'nota', (select max(nota) from public.evaluaciones where usuario_id = u.id and aprobado),
    'certificado', (select jsonb_build_object('codigo', codigo, 'fecha', fecha, 'horas', horas, 'contenidos', contenidos, 'nombre', nombre)
                    from public.certificados where usuario_id = u.id order by fecha desc limit 1)
  ) order by u.invitado_en, u.email), '[]') from public.usuarios u where u.empresa_id = p_empresa $$;

create function public.guardar_onboarding(p_empresa uuid, p_sector text, p_datos jsonb) returns void
language sql security definer set search_path = '' as
  $$ update public.empresas set sector = p_sector, onboarding = p_datos || jsonb_build_object('actualizado', now()) where id = p_empresa $$;

create function public.completar_modulo(p_usuario uuid, p_modulo text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.progreso (usuario_id, modulo_slug) values (p_usuario, p_modulo) on conflict do nothing;
  if found then insert into public.eventos (nombre, props) values ('modulo_completado', jsonb_build_object('modulo', p_modulo)); end if;
end $$;

create function public.ultimas_preguntas(p_usuario uuid) returns jsonb language sql stable security definer set search_path = '' as
  $$ select preguntas from public.evaluaciones where usuario_id = p_usuario order by fecha desc limit 1 $$;

create function public.abrir_evaluacion(p_usuario uuid, p_preguntas jsonb) returns uuid
language sql security definer set search_path = '' as
  $$ insert into public.evaluaciones (usuario_id, preguntas) values (p_usuario, p_preguntas) returning id $$;

create function public.leer_evaluacion(p_id uuid, p_usuario uuid) returns jsonb language sql stable security definer set search_path = '' as
  $$ select preguntas from public.evaluaciones where id = p_id and usuario_id = p_usuario and nota is null $$;

-- Cierra el intento (una sola vez) y, si aprueba, emite el certificado.
create function public.cerrar_evaluacion(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_usuario uuid := (p ->> 'usuario')::uuid; v_codigo text; v_u record;
begin
  update public.evaluaciones set nota = (p ->> 'nota')::integer, aprobado = (p ->> 'aprobado')::boolean, fecha = now()
    where id = (p ->> 'id')::uuid and usuario_id = v_usuario and nota is null;
  if not found then return null; end if;
  if (p ->> 'aprobado')::boolean then
    select u.nombre, u.empresa_id, e.razon_social into v_u from public.usuarios u join public.empresas e on e.id = u.empresa_id where u.id = v_usuario;
    insert into public.certificados (codigo, usuario_id, empresa_id, nombre, empresa_nombre, horas, version_curso, contenidos)
      values (p ->> 'codigo', v_usuario, v_u.empresa_id, v_u.nombre, v_u.razon_social, (p ->> 'horas')::numeric, p ->> 'version', p -> 'contenidos')
      on conflict (usuario_id, version_curso) do nothing;
    if found then insert into public.eventos (nombre) values ('certificado_emitido'); end if;
    select codigo into v_codigo from public.certificados where usuario_id = v_usuario and version_curso = p ->> 'version';
  end if;
  return jsonb_build_object('codigo', v_codigo);
end $$;

create function public.leer_certificado(p_codigo text) returns jsonb language sql stable security definer set search_path = '' as
  $$ select to_jsonb(c) from public.certificados c where codigo = p_codigo $$;

create function public.guardar_lead(p_email text, p_origen text, p_diagnostico jsonb, p_consentimiento boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.leads (email, origen, diagnostico, consentimiento_comercial) values (lower(p_email), p_origen, p_diagnostico, p_consentimiento);
  insert into public.eventos (nombre, props) values ('lead_creado', jsonb_build_object('origen', p_origen));
end $$;

create function public.anotar_evento(p_nombre text, p_ruta text, p_props jsonb) returns void
language sql security definer set search_path = '' as
  $$ insert into public.eventos (nombre, ruta, props) values (p_nombre, p_ruta, coalesce(p_props, '{}')) $$;

-- Solo cifras agregadas: es lo único que sale de la base de datos hacia el repositorio.
create function public.cifras_negocio() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'generado', now(),
    'ventas_por_mes', coalesce((select jsonb_object_agg(mes, d) from (
       select to_char(creado, 'YYYY-MM') mes, jsonb_build_object('ventas', count(*), 'importe_cent', sum(importe_cent)) d
       from public.pedidos where creado > now() - interval '13 months' group by 1) s), '{}'),
    'ventas_por_plan', coalesce((select jsonb_object_agg(plan, n) from (select plan, count(*) n from public.pedidos group by 1) s), '{}'),
    'licencias_activas', (select count(distinct empresa_id) from public.licencias where fin > now()),
    'personas_invitadas', (select count(*) from public.usuarios where rol = 'alumno'),
    'certificados', (select count(*) from public.certificados),
    'leads_7d', (select count(*) from public.leads where creado > now() - interval '7 days'),
    'leads_total', (select count(*) from public.leads),
    'partners_activos', (select count(distinct partner_id) from public.referidos),
    'embudo_30d', coalesce((select jsonb_object_agg(nombre, n) from (select nombre, count(*) n from public.eventos
       where creado > now() - interval '30 days' group by 1) s), '{}')) $$;

-- Supabase concede EXECUTE a anon y authenticated por defecto: se retira a todas.
do $$
declare f record;
begin
  for f in select p.oid::regprocedure as firma from pg_proc p join pg_namespace n on n.oid = p.pronamespace
           where n.nspname = 'public' and p.prosecdef loop
    execute format('revoke all on function %s from public, anon, authenticated', f.firma);
    execute format('grant execute on function %s to service_role', f.firma);
  end loop;
end $$;
revoke all on function privado.licencia_activa(uuid) from public;
