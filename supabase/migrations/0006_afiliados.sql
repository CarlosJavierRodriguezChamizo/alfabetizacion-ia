-- Programa de afiliados (decisión del propietario, 16-12-2026). Cada afiliado tiene un cupón:
-- el cliente paga un 10 % menos la primera vez y el afiliado cobra un 10 % de lo pagado sin IVA.
-- Las renovaciones no llevan ni descuento ni comisión. Una comisión está pendiente durante los
-- 14 días de garantía; después queda a pagar y el propietario la marca como pagada al transferirla.

alter table public.partners
  add column actividad text,
  add column web text,
  add column mensaje text,
  add column codigo_propuesto text,
  add column usuario_id uuid unique,
  add column promo_id text,
  add column creado timestamptz not null default now(),
  add column aprobado timestamptz,
  alter column comision_pct set default 10,
  drop constraint partners_estado_check,
  add constraint partners_estado_check check (estado in ('pendiente', 'activo', 'rechazado', 'baja'));
create unique index partners_email_vivo on public.partners (lower(email)) where estado in ('pendiente', 'activo');

alter table public.referidos
  add column creado timestamptz not null default now(),
  add column anulado timestamptz,
  add column pagado timestamptz;

create function privado.estado_comision(r public.referidos) returns text language sql stable set search_path = '' as $$
  select case when r.anulado is not null then 'anulada' when r.pagado is not null then 'pagada'
              when r.creado > now() - interval '14 days' then 'pendiente' else 'a_pagar' end $$;
revoke all on function privado.estado_comision(public.referidos) from public;

create function public.solicitar_afiliado(p jsonb) returns text
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.partners where lower(email) = lower(p ->> 'email') and estado in ('pendiente', 'activo')) then return 'existe'; end if;
  insert into public.partners (nombre, email, actividad, web, mensaje, codigo_propuesto, estado)
    values (p ->> 'nombre', lower(p ->> 'email'), p ->> 'actividad', p ->> 'web', p ->> 'mensaje', upper(p ->> 'codigo'), 'pendiente');
  insert into public.eventos (nombre) values ('afiliado_solicitud');
  return 'ok';
end $$;

create function public.existe_afiliado(p_email text) returns boolean language sql stable security definer set search_path = '' as
  $$ select exists (select 1 from public.partners where lower(email) = lower(p_email) and estado = 'activo') $$;

-- Lo que ve el afiliado: sus ventas con el nombre de la empresa, sin correos ni personas.
create function public.panel_afiliado(p_usuario uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('nombre', pa.nombre, 'codigo', pa.codigo, 'comision_pct', pa.comision_pct,
    'ventas', coalesce((select jsonb_agg(jsonb_build_object('fecha', r.creado, 'empresa', e.razon_social, 'plan', pe.plan,
        'importe_cent', pe.importe_cent, 'comision_cent', r.comision_cent, 'estado', privado.estado_comision(r)) order by r.creado desc)
      from public.referidos r join public.pedidos pe on pe.id = r.pedido_id left join public.empresas e on e.id = pe.empresa_id
      where r.partner_id = pa.id), '[]'))
  from public.partners pa where pa.usuario_id = p_usuario and pa.estado = 'activo' $$;

create function public.admin_afiliados() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'solicitudes', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'nombre', nombre, 'email', email, 'actividad', actividad,
        'web', web, 'mensaje', mensaje, 'codigo_propuesto', codigo_propuesto, 'creado', creado) order by creado)
      from public.partners where estado = 'pendiente'), '[]'),
    'afiliados', coalesce((select jsonb_agg(jsonb_build_object('id', pa.id, 'nombre', pa.nombre, 'email', pa.email, 'codigo', pa.codigo,
        'aprobado', pa.aprobado, 'ventas', (select count(*) from public.referidos r where r.partner_id = pa.id and r.anulado is null),
        'pendiente_cent', (select coalesce(sum(comision_cent), 0) from public.referidos r where r.partner_id = pa.id and privado.estado_comision(r) = 'pendiente'),
        'a_pagar_cent', (select coalesce(sum(comision_cent), 0) from public.referidos r where r.partner_id = pa.id and privado.estado_comision(r) = 'a_pagar'),
        'pagado_cent', (select coalesce(sum(comision_cent), 0) from public.referidos r where r.partner_id = pa.id and r.pagado is not null)) order by pa.aprobado desc nulls last)
      from public.partners pa where pa.estado = 'activo'), '[]')) $$;

create function public.codigo_afiliado_libre(p_codigo text, p_id uuid) returns boolean language sql stable security definer set search_path = '' as
  $$ select not exists (select 1 from public.partners where codigo = upper(p_codigo) and id <> p_id) $$;

create function public.aprobar_afiliado(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v public.partners;
begin
  update public.partners set estado = 'activo', codigo = upper(p ->> 'codigo'), usuario_id = (p ->> 'usuario_id')::uuid,
      promo_id = p ->> 'promo_id', aprobado = now()
    where id = (p ->> 'id')::uuid and estado = 'pendiente' returning * into v;
  if not found then return null; end if;
  insert into public.eventos (nombre) values ('afiliado_aprobado');
  return jsonb_build_object('nombre', v.nombre, 'email', v.email, 'codigo', v.codigo);
end $$;

create function public.leer_afiliado(p_id uuid) returns jsonb language sql stable security definer set search_path = '' as
  $$ select jsonb_build_object('id', id, 'nombre', nombre, 'email', email, 'estado', estado, 'codigo', codigo, 'codigo_propuesto', codigo_propuesto, 'promo_id', promo_id)
     from public.partners where id = p_id $$;

create function public.rechazar_afiliado(p_id uuid) returns boolean language sql security definer set search_path = '' as
  $$ update public.partners set estado = 'rechazado' where id = p_id and estado = 'pendiente' returning true $$;

-- Las comisiones ya generadas se siguen pagando; el cupón deja de funcionar.
create function public.baja_afiliado(p_id uuid) returns text language sql security definer set search_path = '' as
  $$ update public.partners set estado = 'baja' where id = p_id and estado = 'activo' returning coalesce(promo_id, '') $$;

create function public.pagar_afiliado(p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_n integer; v_total integer;
begin
  with p as (update public.referidos r set pagado = now(), liquidado = true
             where r.partner_id = p_id and privado.estado_comision(r) = 'a_pagar' returning comision_cent)
  select count(*), coalesce(sum(comision_cent), 0) into v_n, v_total from p;
  return jsonb_build_object('comisiones', v_n, 'importe_cent', v_total);
end $$;

-- Devolución completa de la primera compra: su comisión se anula si aún no se ha pagado.
create function public.anular_comision(p jsonb) returns integer
language plpgsql security definer set search_path = '' as $$
declare v_n integer;
begin
  update public.referidos r set anulado = now()
    where r.anulado is null and r.pagado is null and r.pedido_id = (
      select pe.id from public.pedidos pe join public.empresas e on e.id = pe.empresa_id
      where e.stripe_customer_id = p ->> 'customer_id' order by pe.creado desc limit 1);
  get diagnostics v_n = row_count;
  return v_n;
end $$;

do $$
declare f text;
begin
  foreach f in array array['solicitar_afiliado(jsonb)', 'existe_afiliado(text)', 'panel_afiliado(uuid)', 'admin_afiliados()',
    'codigo_afiliado_libre(text,uuid)', 'aprobar_afiliado(jsonb)', 'leer_afiliado(uuid)', 'rechazar_afiliado(uuid)', 'baja_afiliado(uuid)',
    'pagar_afiliado(uuid)', 'anular_comision(jsonb)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end $$;
