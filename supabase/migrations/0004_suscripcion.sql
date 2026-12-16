-- Cobro por suscripción anual (decidido por el propietario el 16-12-2026). La primera compra entra por
-- registrar_pago; cada año, la factura pagada de Stripe alarga la licencia con renovar_suscripcion.
alter table public.empresas
  add column stripe_subscription_id text,
  add column renovacion text check (renovacion in ('automatica', 'cancelada'));

-- Estado de la suscripción de una empresa, buscada por su cliente de Stripe.
create function public.estado_suscripcion(p jsonb) returns boolean
language sql security definer set search_path = '' as $$
  with e as (
    update public.empresas set
      stripe_subscription_id = coalesce(p ->> 'subscription_id', stripe_subscription_id),
      renovacion = p ->> 'renovacion'
    where stripe_customer_id = p ->> 'customer_id' returning 1)
  select exists (select 1 from e) $$;

-- Cobro de un año más. Idempotente por factura. Empalma con la licencia vigente; si ya caducó, empieza hoy.
-- Sin comisión de partner: es del primer año.
create function public.renovar_suscripcion(p jsonb) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_empresa uuid;
  v_pedido public.pedidos;
  v_inicio timestamptz;
begin
  perform pg_advisory_xact_lock(hashtext(p ->> 'invoice_id'));
  select * into v_pedido from public.pedidos where stripe_session_id = p ->> 'invoice_id' or stripe_event_id = p ->> 'event_id';
  if found then return jsonb_build_object('nuevo', false, 'empresa_id', v_pedido.empresa_id); end if;

  select id into v_empresa from public.empresas where stripe_customer_id = p ->> 'customer_id' order by creada limit 1;
  if not found then return jsonb_build_object('nuevo', false, 'empresa_id', null); end if;

  select greatest(now(), coalesce(max(fin), now())) into v_inicio from public.licencias where empresa_id = v_empresa;
  insert into public.pedidos (stripe_session_id, stripe_event_id, empresa_id, plan, importe_cent, iva_cent, origen)
    values (p ->> 'invoice_id', p ->> 'event_id', v_empresa, p ->> 'plan', (p ->> 'importe_cent')::integer,
            (p ->> 'iva_cent')::integer, 'renovacion') returning * into v_pedido;
  insert into public.licencias (empresa_id, plan, plazas, inicio, fin, pedido_id)
    values (v_empresa, p ->> 'plan', (p ->> 'plazas')::integer, v_inicio, v_inicio + make_interval(months => (p ->> 'meses')::integer), v_pedido.id);
  update public.empresas set renovacion = 'automatica' where id = v_empresa;
  insert into public.eventos (nombre, props) values ('renovacion_ok', jsonb_build_object('plan', p ->> 'plan'));
  return jsonb_build_object('nuevo', true, 'empresa_id', v_empresa);
end $$;

-- El panel de la empresa dice si se renueva sola o si está cancelada.
create or replace function public.perfil(p_usuario uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'id', u.id, 'email', u.email, 'nombre', u.nombre, 'rol', u.rol, 'itinerario', u.itinerario,
    'empresa', jsonb_build_object('id', e.id, 'razon_social', e.razon_social, 'cif', e.cif, 'sector', e.sector,
      'onboarding', e.onboarding, 'stripe_customer_id', e.stripe_customer_id, 'renovacion', e.renovacion),
    'licencia', privado.licencia_activa(u.empresa_id),
    'completados', coalesce((select jsonb_agg(modulo_slug) from public.progreso where usuario_id = u.id), '[]'),
    'certificado', (select jsonb_build_object('codigo', codigo, 'fecha', fecha, 'version', version_curso)
                    from public.certificados where usuario_id = u.id order by fecha desc limit 1))
  from public.usuarios u left join public.empresas e on e.id = u.empresa_id where u.id = p_usuario $$;

revoke all on function public.estado_suscripcion(jsonb), public.renovar_suscripcion(jsonb), public.perfil(uuid) from public, anon, authenticated;
grant execute on function public.estado_suscripcion(jsonb), public.renovar_suscripcion(jsonb), public.perfil(uuid) to service_role;
