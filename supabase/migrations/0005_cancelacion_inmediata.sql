-- Si la suscripción termina antes de acabar el año pagado (devolución por la garantía y cancelación
-- inmediata desde Stripe), el acceso se corta en esa fecha. Al final natural del periodo no cambia nada.
create function public.cortar_licencia(p jsonb) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  v_hasta timestamptz := to_timestamp((p ->> 'hasta')::bigint);
  v_n integer;
begin
  update public.licencias l set inicio = least(l.inicio, v_hasta), fin = v_hasta
    from public.empresas e
    where e.id = l.empresa_id and e.stripe_customer_id = p ->> 'customer_id' and l.fin > v_hasta;
  get diagnostics v_n = row_count;
  if v_n > 0 then insert into public.eventos (nombre, props) values ('licencia_cortada', jsonb_build_object('licencias', v_n)); end if;
  return v_n;
end $$;

revoke all on function public.cortar_licencia(jsonb) from public, anon, authenticated;
grant execute on function public.cortar_licencia(jsonb) to service_role;
