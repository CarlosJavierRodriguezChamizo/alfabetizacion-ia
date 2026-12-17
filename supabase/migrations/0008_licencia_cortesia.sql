-- Licencias de cortesía (decisión del propietario, 17-12-2026): sin pedido detrás, no caducan y no se cobran.
-- Hoy solo la del propio propietario. Stripe no las toca: ni una cancelación las corta ni una renovación
-- empalma con su fecha de fin (que es lejanísima).
create or replace function public.cortar_licencia(p jsonb) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_hasta timestamptz := to_timestamp((p ->> 'hasta')::bigint);
  v_n integer;
begin
  update public.licencias l set inicio = least(l.inicio, v_hasta), fin = v_hasta
    from public.empresas e
    where e.id = l.empresa_id and e.stripe_customer_id = p ->> 'customer_id' and l.fin > v_hasta and l.pedido_id is not null;
  get diagnostics v_n = row_count;
  if v_n > 0 then insert into public.eventos (nombre, props) values ('licencia_cortada', jsonb_build_object('licencias', v_n)); end if;
  return v_n;
end $$;

create or replace function public.renovar_suscripcion(p jsonb) returns jsonb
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

  select greatest(now(), coalesce(max(fin), now())) into v_inicio from public.licencias where empresa_id = v_empresa and pedido_id is not null;
  insert into public.pedidos (stripe_session_id, stripe_event_id, empresa_id, plan, importe_cent, iva_cent, origen)
    values (p ->> 'invoice_id', p ->> 'event_id', v_empresa, p ->> 'plan', (p ->> 'importe_cent')::integer,
            (p ->> 'iva_cent')::integer, 'renovacion') returning * into v_pedido;
  insert into public.licencias (empresa_id, plan, plazas, inicio, fin, pedido_id)
    values (v_empresa, p ->> 'plan', (p ->> 'plazas')::integer, v_inicio, v_inicio + make_interval(months => (p ->> 'meses')::integer), v_pedido.id);
  update public.empresas set renovacion = 'automatica' where id = v_empresa;
  insert into public.eventos (nombre, props) values ('renovacion_ok', jsonb_build_object('plan', p ->> 'plan'));
  return jsonb_build_object('nuevo', true, 'empresa_id', v_empresa);
end $$;

revoke all on function public.cortar_licencia(jsonb), public.renovar_suscripcion(jsonb) from public, anon, authenticated;
grant execute on function public.cortar_licencia(jsonb), public.renovar_suscripcion(jsonb) to service_role;

-- La licencia: Plan Grande, sin pedido, hasta el año 2999, para la empresa del propietario.
insert into public.licencias (empresa_id, plan, plazas, inicio, fin)
  select u.empresa_id, 'grande', 250, now(), '2999-12-31'::timestamptz
  from public.usuarios u
  where u.rol = 'owner' and u.empresa_id is not null
    and not exists (select 1 from public.licencias l where l.empresa_id = u.empresa_id and l.pedido_id is null);
