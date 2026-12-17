-- Licencias que solo abren algunos cursos (decisión del propietario, 17-12-2026: acceso de cortesía
-- a un partner con el curso principal y el de ciberseguridad). null = todos los cursos, como hasta ahora.
-- El curso principal se llama «alfabetizacion»; los demás, por su id («ciberseguridad-inicial», …).
alter table public.licencias add column cursos text[];

create or replace function privado.licencia_activa(p_empresa uuid) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('plan', plan, 'plazas', plazas, 'cursos', cursos,
    'fin', (select max(fin) from public.licencias where empresa_id = p_empresa))
  from public.licencias where empresa_id = p_empresa and inicio <= now() and fin > now() order by plazas desc limit 1 $$;
revoke all on function privado.licencia_activa(uuid) from public;
