-- Datos de cobro del afiliado (decisión del propietario, 17-12-2026): beneficiario e IBAN para la transferencia.
-- Los escribe el propio afiliado desde su panel. Él ve su IBAN abreviado; el propietario lo ve entero para pagar.

alter table public.partners
  add column beneficiario text,
  add column iban text,
  add column cobro_actualizado timestamptz;

create function public.guardar_cobro_afiliado(p_usuario uuid, p jsonb) returns boolean
language sql security definer set search_path = '' as $$
  update public.partners set beneficiario = p ->> 'beneficiario', iban = p ->> 'iban', cobro_actualizado = now()
    where usuario_id = p_usuario and estado = 'activo' returning true $$;

create or replace function public.panel_afiliado(p_usuario uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('nombre', pa.nombre, 'codigo', pa.codigo, 'comision_pct', pa.comision_pct,
    'cobro', case when pa.iban is null then null else jsonb_build_object('beneficiario', pa.beneficiario,
      'iban_final', right(pa.iban, 4), 'actualizado', pa.cobro_actualizado) end,
    'ventas', coalesce((select jsonb_agg(jsonb_build_object('fecha', r.creado, 'empresa', e.razon_social, 'plan', pe.plan,
        'importe_cent', pe.importe_cent, 'comision_cent', r.comision_cent, 'estado', privado.estado_comision(r)) order by r.creado desc)
      from public.referidos r join public.pedidos pe on pe.id = r.pedido_id left join public.empresas e on e.id = pe.empresa_id
      where r.partner_id = pa.id), '[]'))
  from public.partners pa where pa.usuario_id = p_usuario and pa.estado = 'activo' $$;

create or replace function public.admin_afiliados() returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'solicitudes', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'nombre', nombre, 'email', email, 'actividad', actividad,
        'web', web, 'mensaje', mensaje, 'codigo_propuesto', codigo_propuesto, 'creado', creado) order by creado)
      from public.partners where estado = 'pendiente'), '[]'),
    'afiliados', coalesce((select jsonb_agg(jsonb_build_object('id', pa.id, 'nombre', pa.nombre, 'email', pa.email, 'codigo', pa.codigo,
        'aprobado', pa.aprobado, 'beneficiario', pa.beneficiario, 'iban', pa.iban,
        'ventas', (select count(*) from public.referidos r where r.partner_id = pa.id and r.anulado is null),
        'pendiente_cent', (select coalesce(sum(comision_cent), 0) from public.referidos r where r.partner_id = pa.id and privado.estado_comision(r) = 'pendiente'),
        'a_pagar_cent', (select coalesce(sum(comision_cent), 0) from public.referidos r where r.partner_id = pa.id and privado.estado_comision(r) = 'a_pagar'),
        'pagado_cent', (select coalesce(sum(comision_cent), 0) from public.referidos r where r.partner_id = pa.id and r.pagado is not null)) order by pa.aprobado desc nulls last)
      from public.partners pa where pa.estado = 'activo'), '[]')) $$;

revoke all on function public.guardar_cobro_afiliado(uuid, jsonb), public.panel_afiliado(uuid), public.admin_afiliados() from public, anon, authenticated;
grant execute on function public.guardar_cobro_afiliado(uuid, jsonb), public.panel_afiliado(uuid), public.admin_afiliados() to service_role;
